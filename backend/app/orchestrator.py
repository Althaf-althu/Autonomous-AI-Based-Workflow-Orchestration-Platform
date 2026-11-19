import asyncio
import logging
from typing import Dict, Any, List, Set, Optional
from datetime import datetime
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.config import settings
from backend.app.models import Workflow, Task
from backend.app.database import async_session_factory
from backend.app.tools.registry import registry
from backend.app.audit import log_audit_event
from backend.app.planner import replan_on_failure

logger = logging.getLogger("orchestrator")

# Global event queues for active SSE client streams: workflow_id -> Set of asyncio.Queue
_active_streams: Dict[str, Set[asyncio.Queue]] = {}

# Execution control: workflow_id -> asyncio.Event (Set when running, cleared when paused/stopped)
_pause_events: Dict[str, asyncio.Event] = {}

# Active running background tasks: workflow_id -> asyncio.Task
_running_workflows: Dict[str, asyncio.Task] = {}

def get_or_create_stream(workflow_id: str) -> asyncio.Queue:
    queue = asyncio.Queue()
    if workflow_id not in _active_streams:
        _active_streams[workflow_id] = set()
    _active_streams[workflow_id].add(queue)
    return queue

def remove_stream(workflow_id: str, queue: asyncio.Queue) -> None:
    if workflow_id in _active_streams and queue in _active_streams[workflow_id]:
        _active_streams[workflow_id].remove(queue)
        if not _active_streams[workflow_id]:
            del _active_streams[workflow_id]

async def broadcast_event(workflow_id: str, event_type: str, data: Dict[str, Any]) -> None:
    """Broadcasts a real-time event to all connected SSE clients."""
    if workflow_id in _active_streams:
        payload = {"event": event_type, "data": data, "timestamp": datetime.utcnow().isoformat()}
        for q in list(_active_streams[workflow_id]):
            try:
                await q.put(payload)
            except Exception as e:
                logger.warning(f"Error putting event to queue: {e}")

async def pause_workflow(workflow_id: str) -> None:
    """Pauses workflow execution safely."""
    if workflow_id in _pause_events:
        _pause_events[workflow_id].clear()
    
    async with async_session_factory() as session:
        wf = await session.get(Workflow, workflow_id)
        if wf and wf.status in ["running", "planning"]:
            wf.status = "paused"
            await session.commit()
            await log_audit_event(
                session=session,
                workflow_id=workflow_id,
                event_type="WORKFLOW_PAUSED",
                actor="human",
                details={"message": "Execution paused by user"}
            )
            await broadcast_event(workflow_id, "workflow_paused", {"workflow_id": workflow_id})

async def resume_workflow(workflow_id: str) -> None:
    """Resumes or starts a paused workflow."""
    if workflow_id in _pause_events:
        _pause_events[workflow_id].set()
    else:
        _pause_events[workflow_id] = asyncio.Event()
        _pause_events[workflow_id].set()

    async with async_session_factory() as session:
        wf = await session.get(Workflow, workflow_id)
        if wf and wf.status in ["paused", "waiting_approval"]:
            wf.status = "running"
            await session.commit()
            await log_audit_event(
                session=session,
                workflow_id=workflow_id,
                event_type="WORKFLOW_RESUMED",
                actor="human",
                details={"message": "Execution resumed by user"}
            )
            await broadcast_event(workflow_id, "workflow_resumed", {"workflow_id": workflow_id})
    
    # If not actively running in background, trigger engine run loop
    if workflow_id not in _running_workflows or _running_workflows[workflow_id].done():
        _running_workflows[workflow_id] = asyncio.create_task(run_workflow_execution_loop(workflow_id))

async def handle_human_approval(
    workflow_id: str,
    task_id: str,
    decision: str,
    edited_payload: Optional[Dict[str, Any]] = None
) -> None:
    """Processes human approval / rejection / edit for a paused node."""
    async with async_session_factory() as session:
        task = await session.get(Task, (task_id, workflow_id))
        if not task:
            raise ValueError("Task not found")

        if decision == "approve":
            task.requires_approval = False
            task.status = "pending"
            if edited_payload:
                task.input_payload = edited_payload

            await session.commit()
            await log_audit_event(
                session=session,
                workflow_id=workflow_id,
                task_id=task_id,
                event_type="APPROVAL_GRANTED",
                actor="human",
                details={"edited": bool(edited_payload), "payload": task.input_payload}
            )
            await broadcast_event(workflow_id, "task_approved", {"task_id": task_id})
            
            # Resume workflow execution
            await resume_workflow(workflow_id)

        elif decision == "reject":
            task.status = "failed"
            task.error_message = "Rejected by human operator"
            await session.commit()
            await log_audit_event(
                session=session,
                workflow_id=workflow_id,
                task_id=task_id,
                event_type="APPROVAL_REJECTED",
                actor="human",
                details={"reason": "Operator declined approval"}
            )
            await broadcast_event(workflow_id, "task_rejected", {"task_id": task_id})
            # Trigger recovery/replanning
            await resume_workflow(workflow_id)

async def execute_single_task(workflow_id: str, task_id: str) -> None:
    """Executes a single task with simulated progress, retries, and backoff."""
    executor = None
    max_retries = 3

    while True:
        # Check pause event before each attempt
        if workflow_id in _pause_events:
            await _pause_events[workflow_id].wait()

        async with async_session_factory() as session:
            task = await session.get(Task, (task_id, workflow_id))
            if not task or task.status == "completed":
                return

            executor = registry.get_executor(task.tool_name)
            max_retries = task.max_retries
            current_retry = task.retry_count
            input_payload = dict(task.input_payload)

            task.status = "running"
            task.progress = 10
            await session.commit()

        await broadcast_event(workflow_id, "task_started", {"task_id": task_id, "progress": 10})
        await asyncio.sleep(settings.STEP_EXECUTION_DELAY * 0.5)

        # Simulate gradual phase progress for UI visualization
        for p in [35, 65, 85]:
            if workflow_id in _pause_events:
                await _pause_events[workflow_id].wait()
            async with async_session_factory() as session:
                task = await session.get(Task, (task_id, workflow_id))
                if task:
                    task.progress = p
                    await session.commit()
            await broadcast_event(workflow_id, "task_progress", {"task_id": task_id, "progress": p})
            await asyncio.sleep(settings.STEP_EXECUTION_DELAY * 0.3)

        # Execute the actual tool
        try:
            if not executor:
                raise ValueError(f"Tool '{task.tool_name}' not found in registry")

            output = await executor(input_payload, attempt=current_retry + 1)

            # Success!
            async with async_session_factory() as session:
                task = await session.get(Task, (task_id, workflow_id))
                task.status = "completed"
                task.progress = 100
                task.output_payload = output
                task.summary = output.get("summary", f"Successfully completed {task.title}")
                await session.commit()

                await log_audit_event(
                    session=session,
                    workflow_id=workflow_id,
                    task_id=task_id,
                    event_type="TASK_COMPLETED",
                    actor=f"tool:{task.tool_name}",
                    details={"output": output}
                )

            await broadcast_event(workflow_id, "task_completed", {
                "task_id": task_id,
                "progress": 100,
                "summary": output.get("summary"),
                "output": output
            })
            return

        except Exception as exc:
            logger.warning(f"Task {task_id} failed: {exc}")
            
            async with async_session_factory() as session:
                task = await session.get(Task, (task_id, workflow_id))
                task.retry_count += 1
                new_retry_count = task.retry_count

                if new_retry_count <= max_retries:
                    backoff = min(2 ** new_retry_count, 10)
                    task.status = "retrying"
                    task.error_message = f"Attempt {new_retry_count} failed: {str(exc)}. Retrying in {backoff}s..."
                    await session.commit()

                    await log_audit_event(
                        session=session,
                        workflow_id=workflow_id,
                        task_id=task_id,
                        event_type="RETRY_SCHEDULED",
                        actor="orchestrator",
                        details={"attempt": new_retry_count, "backoff_seconds": backoff, "error": str(exc)}
                    )

                    await broadcast_event(workflow_id, "task_retrying", {
                        "task_id": task_id,
                        "retry_count": new_retry_count,
                        "backoff_seconds": backoff,
                        "error": str(exc)
                    })

                    await asyncio.sleep(backoff)
                    # Loop continues for next retry attempt
                else:
                    # Permanent failure
                    task.status = "failed"
                    task.error_message = f"Exceeded max retries. Final error: {str(exc)}"
                    await session.commit()

                    await log_audit_event(
                        session=session,
                        workflow_id=workflow_id,
                        task_id=task_id,
                        event_type="TASK_FAILED",
                        actor="orchestrator",
                        details={"error": str(exc), "retries_exhausted": new_retry_count}
                    )

                    await broadcast_event(workflow_id, "task_failed", {
                        "task_id": task_id,
                        "error": str(exc)
                    })
                    return

async def run_workflow_execution_loop(workflow_id: str) -> None:
    """Main dependency-aware DAG execution loop."""
    logger.info(f"Starting orchestration execution loop for workflow {workflow_id}")

    if workflow_id not in _pause_events:
        _pause_events[workflow_id] = asyncio.Event()
        _pause_events[workflow_id].set()

    while True:
        await _pause_events[workflow_id].wait()

        async with async_session_factory() as session:
            wf = await session.get(Workflow, workflow_id)
            if not wf or wf.status in ["paused", "failed", "completed"]:
                break

            tasks_query = await session.execute(
                select(Task).where(Task.workflow_id == workflow_id)
            )
            all_tasks: List[Task] = list(tasks_query.scalars().all())

            # Check if all tasks finished
            statuses = {t.id: t.status for t in all_tasks}
            completed_ids: Set[str] = {t.id for t in all_tasks if t.status == "completed"}
            failed_ids: Set[str] = {t.id for t in all_tasks if t.status == "failed"}

            if len(completed_ids) == len(all_tasks) and len(all_tasks) > 0:
                wf.status = "completed"
                await session.commit()
                await log_audit_event(
                    session=session,
                    workflow_id=workflow_id,
                    event_type="WORKFLOW_COMPLETED",
                    actor="orchestrator",
                    details={"total_tasks": len(all_tasks)}
                )
                await broadcast_event(workflow_id, "workflow_completed", {"workflow_id": workflow_id})
                break

            # Find ready tasks whose upstream dependencies have all completed
            ready_tasks: List[Task] = []
            waiting_approval_found = False

            for task in all_tasks:
                if task.status != "pending":
                    continue

                # Are all dependencies completed?
                deps_met = all(dep in completed_ids for dep in (task.depends_on or []))
                if deps_met:
                    # Check Human-in-the-Loop gate!
                    if task.requires_approval:
                        task.status = "waiting_approval"
                        wf.status = "waiting_approval"
                        await session.commit()

                        await log_audit_event(
                            session=session,
                            workflow_id=workflow_id,
                            task_id=task.id,
                            event_type="APPROVAL_REQUESTED",
                            actor="orchestrator",
                            details={"task_title": task.title, "payload": task.input_payload}
                        )

                        await broadcast_event(workflow_id, "approval_needed", {
                            "task_id": task.id,
                            "title": task.title,
                            "payload": task.input_payload
                        })
                        waiting_approval_found = True
                    else:
                        ready_tasks.append(task)

            if waiting_approval_found:
                # Halt until human approves
                await asyncio.sleep(1)
                continue

            if not ready_tasks:
                # Check if everything is blocked or in-flight
                running_or_retrying = any(t.status in ["running", "retrying"] for t in all_tasks)
                if not running_or_retrying and not waiting_approval_found:
                    # Check if there are failures that halted progress
                    if failed_ids:
                        wf.status = "failed"
                        await session.commit()
                        await broadcast_event(workflow_id, "workflow_failed", {"failed_tasks": list(failed_ids)})
                    break
                await asyncio.sleep(0.5)
                continue

        # Execute ready independent tasks in parallel
        await asyncio.gather(*[execute_single_task(workflow_id, t.id) for t in ready_tasks])
