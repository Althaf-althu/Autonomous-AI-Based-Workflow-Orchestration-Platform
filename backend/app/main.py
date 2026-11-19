import asyncio
import json
import logging
from contextlib import asynccontextmanager
from typing import List, AsyncGenerator
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.config import settings
from backend.app.database import init_db, get_db
from backend.app.models import Workflow, Task, AuditLog
from backend.app.schemas import (
    WorkflowCreate, WorkflowResponse, WorkflowActionRequest,
    TaskResponse, TaskApprovalRequest, AuditLogResponse
)
from backend.app.tools.registry import registry
import backend.app.tools.demo_tools  # noqa: Ensure demo tools register
from backend.app.audit import log_audit_event
from backend.app.planner import generate_dag_plan
from backend.app.orchestrator import (
    get_or_create_stream, remove_stream, pause_workflow,
    resume_workflow, handle_human_approval, run_workflow_execution_loop,
    broadcast_event
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database schema...")
    await init_db()
    logger.info("Database initialized successfully.")
    yield
    logger.info("Shutting down workflow platform backend.")

app = FastAPI(
    title="Autonomous AI-Based Workflow Orchestration Platform",
    version="0.1.0",
    description="Autonomous Agentic Workflow Engine with Live n8n-Style Directed Acyclic Graphs",
    lifespan=lifespan
)

# Enable CORS for local Vite development & Web UI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def build_workflow_response(session: AsyncSession, wf: Workflow) -> WorkflowResponse:
    """Builds a complete WorkflowResponse with tasks and chronological audit timeline."""
    tasks_res = await session.execute(
        select(Task).where(Task.workflow_id == wf.id)
    )
    tasks = list(tasks_res.scalars().all())

    audit_res = await session.execute(
        select(AuditLog).where(AuditLog.workflow_id == wf.id).order_by(AuditLog.created_at.asc())
    )
    audit_logs = list(audit_res.scalars().all())

    return WorkflowResponse(
        id=wf.id,
        objective=wf.objective,
        status=wf.status,
        created_at=wf.created_at,
        updated_at=wf.updated_at,
        tasks=[TaskResponse.model_validate(t) for t in tasks],
        audit_logs=[AuditLogResponse.model_validate(a) for a in audit_logs]
    )

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "autonomous-workflow-orchestrator",
        "database": "connected",
        "openrouter_configured": bool(settings.OPENROUTER_API_KEY and "your_openrouter_api_key" not in settings.OPENROUTER_API_KEY)
    }

@app.get("/api/tools")
async def list_tools():
    """Returns available tools and their approval requirements."""
    return registry.list_tools()

@app.post("/api/workflows", response_model=WorkflowResponse)
async def create_workflow(payload: WorkflowCreate, db: AsyncSession = Depends(get_db)):
    """
    Creates a new workflow, invokes AI Planner to generate a valid DAG,
    persists tasks and audit entry, and begins orchestration.
    """
    # 1. Create Workflow Record
    workflow = Workflow(objective=payload.objective, status="planning")
    db.add(workflow)
    await db.commit()
    await db.refresh(workflow)

    # 2. Invoke AI Planner (OpenRouter or Smart Fallback)
    try:
        plan = await generate_dag_plan(payload.objective)
    except Exception as e:
        workflow.status = "failed"
        await db.commit()
        raise HTTPException(status_code=400, detail=f"Planning failed: {str(e)}")

    # 3. Persist Planned Tasks
    for pt in plan.tasks:
        task = Task(
            id=pt.id,
            workflow_id=workflow.id,
            title=pt.title,
            description=pt.description,
            tool_name=pt.tool_name,
            depends_on=pt.depends_on,
            requires_approval=pt.requires_approval,
            input_payload=pt.input_payload,
            status="pending",
            progress=0
        )
        db.add(task)

    workflow.status = "running"
    await db.commit()

    # 4. Record Audit Log for Plan Generation
    await log_audit_event(
        session=db,
        workflow_id=workflow.id,
        event_type="PLAN_CREATED",
        actor="planner",
        details={
            "objective": payload.objective,
            "tasks_count": len(plan.tasks),
            "task_ids": [t.id for t in plan.tasks]
        }
    )

    full_wf_response = await build_workflow_response(db, workflow)

    # 5. Start Execution Loop in background
    asyncio.create_task(run_workflow_execution_loop(workflow.id))

    return full_wf_response

@app.get("/api/workflows", response_model=List[WorkflowResponse])
async def list_workflows(db: AsyncSession = Depends(get_db)):
    """Lists recent workflows with tasks and audit records."""
    result = await db.execute(select(Workflow).order_by(Workflow.created_at.desc()))
    workflows = result.scalars().all()
    return [await build_workflow_response(db, wf) for wf in workflows]

@app.get("/api/workflows/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(workflow_id: str, db: AsyncSession = Depends(get_db)):
    """Gets complete workflow details including tasks and audit timeline."""
    wf = await db.get(Workflow, workflow_id)
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return await build_workflow_response(db, wf)

@app.post("/api/workflows/{workflow_id}/action")
async def control_workflow(workflow_id: str, action_req: WorkflowActionRequest, db: AsyncSession = Depends(get_db)):
    """
    Unified Start / Stop / Pause / Resume control endpoint.
    """
    wf = await db.get(Workflow, workflow_id)
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")

    act = action_req.action.lower()
    if act in ["stop", "pause"]:
        await pause_workflow(workflow_id)
        return {"status": "success", "action": "paused", "workflow_id": workflow_id}
    elif act in ["start", "resume"]:
        await resume_workflow(workflow_id)
        return {"status": "success", "action": "resumed", "workflow_id": workflow_id}
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use 'start', 'stop', 'pause', or 'resume'.")

@app.post("/api/workflows/{workflow_id}/tasks/{task_id}/approval")
async def task_approval(
    workflow_id: str,
    task_id: str,
    approval_req: TaskApprovalRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Human-in-the-Loop decision endpoint (Approve / Reject / Edit).
    """
    try:
        await handle_human_approval(
            workflow_id=workflow_id,
            task_id=task_id,
            decision=approval_req.decision.lower(),
            edited_payload=approval_req.edited_payload
        )
        return {"status": "success", "decision": approval_req.decision, "task_id": task_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/workflows/{workflow_id}/stream")
async def stream_workflow_events(workflow_id: str):
    """
    Server-Sent Events (SSE) real-time stream.
    Transmits live task progress, node state transitions, and approval requests.
    """
    queue = get_or_create_stream(workflow_id)

    async def event_generator() -> AsyncGenerator[str, None]:
        try:
            # Send initial connection handshake
            yield f"event: connected\ndata: {json.dumps({'workflow_id': workflow_id})}\n\n"
            while True:
                # Wait for next event or send keep-alive every 15 seconds
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=15.0)
                    event_name = event.get("event", "message")
                    data_json = json.dumps(event.get("data", {}))
                    yield f"event: {event_name}\ndata: {data_json}\n\n"
                except asyncio.TimeoutError:
                    yield ": keep-alive\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            remove_stream(workflow_id, queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
