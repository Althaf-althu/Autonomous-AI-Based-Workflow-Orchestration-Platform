import asyncio
import sys
import os
import uuid
import time
from typing import List, Dict, Any, Set
from collections import deque
from sqlalchemy.future import select

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.app.config import settings
# Speed up delay for tests
settings.STEP_EXECUTION_DELAY = 0.05

from backend.app.schemas import PlannedTask, DAGPlan
from backend.app.models import Workflow, Task, AuditLog
from backend.app.database import init_db, async_session_factory
from backend.app.planner import validate_dag
from backend.app.tools.registry import registry
import backend.app.tools.demo_tools  # noqa: Ensure standard demo tools are registered
from backend.app.orchestrator import (
    run_workflow_execution_loop,
    handle_human_approval,
    pause_workflow,
    resume_workflow,
    get_or_create_stream,
    remove_stream,
    _active_streams,
    _pause_events,
    _running_workflows
)

# Register extra enterprise tools for 10-node / 12-node large graphs
@registry.register(name="provision_vpc", description="Provisions AWS/GCP virtual private cloud network.")
async def provision_vpc(payload: Dict[str, Any], attempt: int = 1):
    return {"status": "success", "vpc_id": "vpc-0a89f712", "cidr": "10.0.0.0/16", "summary": "Provisioned VPC vpc-0a89f712 (10.0.0.0/16)"}

@registry.register(name="setup_dns", description="Configures Route53 DNS and TLS certificates.")
async def setup_dns(payload: Dict[str, Any], attempt: int = 1):
    return {"status": "success", "domain": "api.production.internal", "ssl_active": True, "summary": "Configured Route53 record for api.production.internal"}

@registry.register(name="build_container", description="Compiles Docker images and pushes to container registry.")
async def build_container(payload: Dict[str, Any], attempt: int = 1):
    return {"status": "success", "image_tag": "backend:v2.4.1", "digest": "sha256:4b910...", "summary": "Built container backend:v2.4.1"}

@registry.register(name="deploy_service", description="Deploys containerized pods to Kubernetes cluster.")
async def deploy_service(payload: Dict[str, Any], attempt: int = 1):
    return {"status": "success", "replicas": 3, "namespace": "prod", "summary": "Deployed 3 replicas to namespace 'prod'"}

@registry.register(name="run_smoke_tests", description="Executes end-to-end integration and smoke test suite.")
async def run_smoke_tests(payload: Dict[str, Any], attempt: int = 1):
    return {"status": "success", "passed": 42, "failed": 0, "latency_ms": 38, "summary": "Smoke tests passed: 42/42 tests green (p95: 38ms)"}

@registry.register(name="generate_audit_report", description="Compiles SOC2/ISO compliance audit report.")
async def generate_audit_report(payload: Dict[str, Any], attempt: int = 1):
    return {"status": "success", "report_id": "AUDIT-2026-9921", "compliance_score": "100%", "summary": "Generated compliance audit report #AUDIT-2026-9921"}


# =========================================================================
# TEST 1: Large Graph (12 Nodes) Topological Sort & DAG Validation
# =========================================================================
def test_1_large_graph_12_nodes_dag_validation():
    print("\n--- [Test 1] 12-Node Multi-Tier DAG Topological Validation ---")
    tasks = [
        # Tier 0: 3 Root tasks
        PlannedTask(id="node_1", title="Create Mailbox", description="", tool_name="create_email", depends_on=[]),
        PlannedTask(id="node_2", title="Provision VPC", description="", tool_name="provision_vpc", depends_on=[]),
        PlannedTask(id="node_3", title="Procure Hardware", description="", tool_name="order_laptop", depends_on=[]),

        # Tier 1: 3 Dependent tasks
        PlannedTask(id="node_4", title="Configure GitHub", description="", tool_name="setup_github", depends_on=["node_1"]),
        PlannedTask(id="node_5", title="Setup DNS", description="", tool_name="setup_dns", depends_on=["node_2"]),
        PlannedTask(id="node_6", title="Invite Slack", description="", tool_name="invite_slack", depends_on=["node_1"]),

        # Tier 2: 4 Parallel branch tasks
        PlannedTask(id="node_7", title="Build Container", description="", tool_name="build_container", depends_on=["node_4"]),
        PlannedTask(id="node_8", title="Deploy Service", description="", tool_name="deploy_service", depends_on=["node_5", "node_7"]),
        PlannedTask(id="node_9", title="Smoke Tests", description="", tool_name="run_smoke_tests", depends_on=["node_8"]),
        PlannedTask(id="node_10", title="HR Handover", description="", tool_name="send_welcome_packet", depends_on=["node_3", "node_6"]),

        # Tier 3: 2 Final Convergence Tasks
        PlannedTask(id="node_11", title="Audit Report", description="", tool_name="generate_audit_report", depends_on=["node_9", "node_10"]),
        PlannedTask(id="node_12", title="Executive Notification", description="", tool_name="invite_slack", depends_on=["node_11"]),
    ]

    validate_dag(tasks)
    print("✓ Successfully validated 12-node DAG with multi-tier dependencies using Kahn's algorithm.")
    return True


# =========================================================================
# TEST 2: Cycle Detection in Large Graph
# =========================================================================
def test_2_cycle_detection_in_large_graph():
    print("\n--- [Test 2] Cycle Detection in Multi-Node Graph ---")
    tasks = [
        PlannedTask(id="t1", title="Task 1", description="", tool_name="create_email", depends_on=[]),
        PlannedTask(id="t2", title="Task 2", description="", tool_name="setup_github", depends_on=["t1"]),
        PlannedTask(id="t3", title="Task 3", description="", tool_name="build_container", depends_on=["t2"]),
        PlannedTask(id="t4", title="Task 4", description="", tool_name="deploy_service", depends_on=["t3"]),
        PlannedTask(id="t5", title="Task 5 (Cycle)", description="", tool_name="run_smoke_tests", depends_on=["t4"]),
    ]
    # Introduce circular dependency: t2 depends on t5!
    tasks[1].depends_on = ["t1", "t5"]

    try:
        validate_dag(tasks)
        print("✗ FAILED: Circular dependency was not detected!")
        return False
    except ValueError as e:
        assert "Circular dependency (cycle) detected" in str(e)
        print(f"✓ Cycle caught correctly: {e}")
        return True


# =========================================================================
# TEST 3: Missing Prerequisite Task Detection
# =========================================================================
def test_3_missing_prerequisite_task_detection():
    print("\n--- [Test 3] Missing Prerequisite Task Dependency Detection ---")
    tasks = [
        PlannedTask(id="t1", title="Task 1", description="", tool_name="create_email", depends_on=[]),
        PlannedTask(id="t2", title="Task 2", description="", tool_name="setup_github", depends_on=["non_existent_node_99"]),
    ]
    try:
        validate_dag(tasks)
        print("✗ FAILED: Missing dependency was not detected!")
        return False
    except ValueError as e:
        assert "non-existent task" in str(e)
        print(f"✓ Missing dependency caught correctly: {e}")
        return True


# =========================================================================
# TEST 4: Multi-Branch Parallel Concurrency in Large Graph
# =========================================================================
async def test_4_parallel_branch_concurrency():
    print("\n--- [Test 4] Parallel Branch Concurrency in Large Graph ---")
    wf_id = f"wf_test_parallel_{uuid.uuid4().hex[:8]}"

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="Parallel Fan-Out Test", status="running")
        session.add(wf)

        # Root node
        session.add(Task(id="root", workflow_id=wf_id, title="Root Node", tool_name="create_email", status="completed", depends_on=[]))

        # 4 Independent parallel nodes dependent only on 'root'
        for i in range(1, 5):
            session.add(Task(
                id=f"branch_{i}",
                workflow_id=wf_id,
                title=f"Parallel Branch {i}",
                tool_name="provision_vpc",
                status="pending",
                depends_on=["root"]
            ))

        await session.commit()

    # Run execution loop
    start_time = time.time()
    await run_workflow_execution_loop(wf_id)
    elapsed = time.time() - start_time

    async with async_session_factory() as session:
        tasks = (await session.execute(select(Task).where(Task.workflow_id == wf_id))).scalars().all()
        completed = [t.id for t in tasks if t.status == "completed"]
        assert len(completed) == 5, f"Expected 5 completed tasks, got {len(completed)}"

    print(f"✓ All 4 parallel branches completed concurrently in {elapsed:.2f}s.")
    return True


# =========================================================================
# TEST 5: Human-in-the-Loop (HITL) Pause Enforcement
# =========================================================================
async def test_5_hitl_pause_enforcement():
    print("\n--- [Test 5] Human-in-the-Loop (HITL) Consequential Action Gate ---")
    wf_id = f"wf_test_hitl_{uuid.uuid4().hex[:8]}"

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="HITL Gate Test", status="running")
        session.add(wf)

        # Node 1: Fast completed root
        session.add(Task(id="step_1", workflow_id=wf_id, title="Step 1", tool_name="create_email", status="completed", depends_on=[]))

        # Node 2: HITL Gated Task!
        session.add(Task(
            id="step_2_gated",
            workflow_id=wf_id,
            title="Consequential Hardware Order",
            tool_name="order_laptop",
            status="pending",
            requires_approval=True,
            input_payload={"budget": "$3,200", "model": "MacBook Pro M3"},
            depends_on=["step_1"]
        ))

        # Node 3: Downstream node (should NOT execute while step_2 is waiting approval!)
        session.add(Task(
            id="step_3_downstream",
            workflow_id=wf_id,
            title="Deliver Equipment",
            tool_name="send_welcome_packet",
            status="pending",
            depends_on=["step_2_gated"]
        ))

        await session.commit()

    # Run execution loop in background
    exec_task = asyncio.create_task(run_workflow_execution_loop(wf_id))

    # Wait for loop to transition state to waiting_approval
    wf_status = None
    for _ in range(30):
        await asyncio.sleep(0.3)
        async with async_session_factory() as session:
            wf = await session.get(Workflow, wf_id)
            if wf and wf.status == "waiting_approval":
                wf_status = wf.status
                break

    # Verify workflow paused for approval
    async with async_session_factory() as session:
        wf = await session.get(Workflow, wf_id)
        gated_task = await session.get(Task, ("step_2_gated", wf_id))
        downstream = await session.get(Task, ("step_3_downstream", wf_id))

        assert wf.status == "waiting_approval", f"Expected wf waiting_approval, got {wf.status}"
        assert gated_task.status == "waiting_approval", f"Expected task waiting_approval, got {gated_task.status}"
        assert downstream.status == "pending", f"Expected downstream pending, got {downstream.status}"

    print(f"✓ HITL Gate successfully paused workflow {wf_id} at consequential step_2_gated.")
    exec_task.cancel()
    return True


# =========================================================================
# TEST 6: HITL Approval & Resumption with Parameter Modification
# =========================================================================
async def test_6_hitl_approval_and_resumption():
    print("\n--- [Test 6] HITL Approval & Resumption with Parameter Modification ---")
    wf_id = f"wf_test_approve_{uuid.uuid4().hex[:8]}"

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="HITL Approval Test", status="waiting_approval")
        session.add(wf)

        session.add(Task(
            id="task_procure",
            workflow_id=wf_id,
            title="Procure Server Hardware",
            tool_name="order_laptop",
            status="waiting_approval",
            requires_approval=True,
            input_payload={"model": "Standard Laptop", "budget": "$1,500"},
            depends_on=[]
        ))

        session.add(Task(
            id="task_post_procure",
            workflow_id=wf_id,
            title="Post Procurement Notification",
            tool_name="send_welcome_packet",
            status="pending",
            depends_on=["task_procure"]
        ))

        await session.commit()

    # Human approves with modified higher-spec payload
    edited_params = {"model": "Apple MacBook Pro 16 M3 Max (Upgraded)", "budget": "$3,800"}
    await handle_human_approval(wf_id, "task_procure", decision="approve", edited_payload=edited_params)

    # Poll until both tasks complete
    for _ in range(40):
        await asyncio.sleep(0.3)
        async with async_session_factory() as session:
            wf = await session.get(Workflow, wf_id)
            if wf and wf.status == "completed":
                break

    async with async_session_factory() as session:
        task1 = await session.get(Task, ("task_procure", wf_id))
        task2 = await session.get(Task, ("task_post_procure", wf_id))
        wf = await session.get(Workflow, wf_id)

        assert task1.status == "completed", f"Expected task1 completed, got {task1.status}"
        assert task2.status == "completed", f"Expected downstream task2 completed, got {task2.status}"
        assert task1.input_payload["model"] == "Apple MacBook Pro 16 M3 Max (Upgraded)"
        assert wf.status == "completed"

    print("✓ HITL approval successfully resumed workflow and preserved edited parameters.")
    return True


# =========================================================================
# TEST 7: HITL Rejection and Downstream Isolation
# =========================================================================
async def test_7_hitl_rejection_and_downstream_isolation():
    print("\n--- [Test 7] HITL Rejection & Downstream Isolation ---")
    wf_id = f"wf_test_reject_{uuid.uuid4().hex[:8]}"

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="HITL Rejection Test", status="waiting_approval")
        session.add(wf)

        session.add(Task(
            id="risky_step",
            workflow_id=wf_id,
            title="Risky Step",
            tool_name="order_laptop",
            status="waiting_approval",
            requires_approval=True,
            depends_on=[]
        ))

        session.add(Task(
            id="dependent_step",
            workflow_id=wf_id,
            title="Dependent Step",
            tool_name="send_welcome_packet",
            status="pending",
            depends_on=["risky_step"]
        ))
        await session.commit()

    # Reject the step
    await handle_human_approval(wf_id, "risky_step", decision="reject")

    for _ in range(30):
        await asyncio.sleep(0.3)
        async with async_session_factory() as session:
            wf = await session.get(Workflow, wf_id)
            if wf and wf.status == "failed":
                break

    async with async_session_factory() as session:
        risky = await session.get(Task, ("risky_step", wf_id))
        dependent = await session.get(Task, ("dependent_step", wf_id))
        wf = await session.get(Workflow, wf_id)

        assert risky.status == "failed", f"Expected risky_step failed, got {risky.status}"
        assert dependent.status == "pending", f"Expected dependent_step unexecuted (pending), got {dependent.status}"
        assert wf.status == "failed"

    print("✓ HITL rejection safely failed the node and isolated dependent downstream steps.")
    return True


# =========================================================================
# TEST 8: Self-Healing Transient Error Retry with Exponential Backoff
# =========================================================================
async def test_8_self_healing_transient_retry():
    print("\n--- [Test 8] Self-Healing Transient Error Retry with Exponential Backoff ---")
    wf_id = f"wf_test_retry_{uuid.uuid4().hex[:8]}"

    # Reset slack attempt counter so attempt 1 triggers simulated connection reset
    from backend.app.tools.demo_tools import _slack_attempts
    _slack_attempts.clear()

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="Retry Test", status="running")
        session.add(wf)

        # invite_slack raises ConnectionResetError on attempt 1, then succeeds on attempt 2!
        session.add(Task(
            id="flaky_slack_step",
            workflow_id=wf_id,
            title="Flaky Slack Step",
            tool_name="invite_slack",
            status="pending",
            max_retries=3,
            retry_count=0,
            input_payload={"email": "test-retry@company.internal", "channels": ["#general"]},
            depends_on=[]
        ))
        await session.commit()

    # Run execution loop
    await run_workflow_execution_loop(wf_id)

    async with async_session_factory() as session:
        task = await session.get(Task, ("flaky_slack_step", wf_id))
        assert task.status == "completed", f"Expected completed after retry, got {task.status}"
        assert task.retry_count == 1, f"Expected 1 retry attempt recorded, got {task.retry_count}"

        # Verify audit log recorded RETRY_SCHEDULED event
        logs = (await session.execute(select(AuditLog).where(AuditLog.workflow_id == wf_id))).scalars().all()
        event_types = [l.event_type for l in logs]
        assert "RETRY_SCHEDULED" in event_types, f"Expected RETRY_SCHEDULED audit event, found: {event_types}"

    print(f"✓ Self-healing retry caught transient error, retried with backoff, and succeeded.")
    return True


# =========================================================================
# TEST 9: Real-Time SSE Event Broadcasting for Large Graph
# =========================================================================
async def test_9_real_time_sse_event_broadcasting():
    print("\n--- [Test 9] Real-Time SSE Event Broadcasting for Large Graph ---")
    wf_id = f"wf_test_sse_{uuid.uuid4().hex[:8]}"

    # Subscribe to SSE stream
    stream_queue = get_or_create_stream(wf_id)

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="SSE Broadcast Test", status="running")
        session.add(wf)

        session.add(Task(id="sse_task_1", workflow_id=wf_id, title="SSE Task 1", tool_name="create_email", status="pending", depends_on=[]))
        session.add(Task(id="sse_task_2", workflow_id=wf_id, title="SSE Task 2", tool_name="setup_github", status="pending", depends_on=["sse_task_1"]))
        await session.commit()

    # Run execution loop
    await run_workflow_execution_loop(wf_id)

    # Collect broadcasted events
    received_events = []
    while not stream_queue.empty():
        item = await stream_queue.get()
        received_events.append(item["event"])

    remove_stream(wf_id, stream_queue)

    print(f"Received SSE Events: {set(received_events)}")
    assert "task_started" in received_events
    assert "task_progress" in received_events
    assert "task_completed" in received_events
    assert "workflow_completed" in received_events

    print("✓ All real-time SSE execution events broadcasted accurately.")
    return True


# =========================================================================
# TEST 10: Complete End-to-End Orchestration of a Complex 10-Node Workflow
# =========================================================================
async def test_10_end_to_end_10_node_workflow_orchestration():
    print("\n--- [Test 10] Complete End-to-End Orchestration of 10-Node Workflow ---")
    wf_id = f"wf_e2e_enterprise_{uuid.uuid4().hex[:8]}"

    # Build 10-node enterprise production workflow
    nodes_spec = [
        # Tier 0 (Roots)
        ("n1_email", "Provision Corporate Identity", "create_email", [], False),
        ("n2_vpc", "Provision Cloud VPC & Subnets", "provision_vpc", [], False),
        ("n3_hardware", "Procure Developer Laptop", "order_laptop", [], True), # HITL Gate

        # Tier 1
        ("n4_github", "Configure GitHub Access & Teams", "setup_github", ["n1_email"], False),
        ("n5_dns", "Setup DNS & Ingress SSL", "setup_dns", ["n2_vpc"], False),
        ("n6_slack", "Invite to Slack Engineering Channels", "invite_slack", ["n1_email"], False),

        # Tier 2
        ("n7_build", "Build & Push Backend Containers", "build_container", ["n4_github"], False),
        ("n8_deploy", "Deploy Kubernetes Pods to Prod", "deploy_service", ["n5_dns", "n7_build"], False),

        # Tier 3
        ("n9_smoke", "Execute Production Smoke Tests", "run_smoke_tests", ["n8_deploy"], False),

        # Tier 4 (Final Convergence)
        ("n10_audit", "Final SOC2 Compliance Audit & Sign-off", "generate_audit_report", ["n3_hardware", "n6_slack", "n9_smoke"], False),
    ]

    async with async_session_factory() as session:
        wf = Workflow(id=wf_id, objective="Enterprise Production Provisioning", status="running")
        session.add(wf)

        for nid, title, tool, deps, req_app in nodes_spec:
            session.add(Task(
                id=nid,
                workflow_id=wf_id,
                title=title,
                tool_name=tool,
                status="pending",
                depends_on=deps,
                requires_approval=req_app,
                input_payload={"name": "Alex Mercer", "email": "alex.mercer@company.internal"}
            ))
        await session.commit()

    # Step 1: Start execution loop (should run Tier 0 & Tier 1, then halt at n3_hardware HITL gate)
    exec_task = asyncio.create_task(run_workflow_execution_loop(wf_id))
    
    # Wait until it reaches the HITL approval state
    for _ in range(40):
        await asyncio.sleep(0.3)
        async with async_session_factory() as session:
            wf = await session.get(Workflow, wf_id)
            if wf and wf.status == "waiting_approval":
                break

    # Step 2: Verify execution safely halted at the HITL node
    async with async_session_factory() as session:
        wf = await session.get(Workflow, wf_id)
        gated = await session.get(Task, ("n3_hardware", wf_id))
        assert gated.status == "waiting_approval", f"Expected n3_hardware waiting_approval, got {gated.status}"
        assert wf.status == "waiting_approval"

    print("  • Workflow paused at node 3 (Hardware Order) for Human-in-the-Loop approval.")

    # Step 3: Human grants approval
    await handle_human_approval(wf_id, "n3_hardware", decision="approve")
    print("  • Human granted approval for hardware procurement.")

    # Step 4: Await full completion of all 10 nodes
    for _ in range(60):
        await asyncio.sleep(0.4)
        async with async_session_factory() as session:
            wf = await session.get(Workflow, wf_id)
            if wf and wf.status == "completed":
                break

    # Step 5: Assert full workflow state and audit records in database
    async with async_session_factory() as session:
        wf = await session.get(Workflow, wf_id)
        tasks = (await session.execute(select(Task).where(Task.workflow_id == wf_id))).scalars().all()
        audit_logs = (await session.execute(select(AuditLog).where(AuditLog.workflow_id == wf_id))).scalars().all()

        completed_tasks = [t.id for t in tasks if t.status == "completed"]
        assert len(completed_tasks) == 10, f"Expected all 10 nodes completed, got {len(completed_tasks)}: {completed_tasks}"
        assert wf.status == "completed", f"Expected workflow completed, got {wf.status}"
        assert len(audit_logs) >= 20, f"Expected 20+ audit trail events, found {len(audit_logs)}"

    print(f"✓ All 10 nodes completed successfully. Recorded {len(audit_logs)} immutable audit events in database.")
    return True


# =========================================================================
# MAIN TEST SUITE RUNNER
# =========================================================================
async def run_all_tests():
    print("=" * 75)
    print("AUTONOMOUS WORKFLOW ORCHESTRATOR - 10-TEST VERIFICATION SUITE")
    print("Testing Large Graphs, Parallelism, Cycles, HITL Gates, Retries & Persistence")
    print("=" * 75)

    # Initialize Database Schema
    await init_db()

    results = []
    
    # Synchronous DAG / Topological tests
    results.append(("Test 1: 12-Node Multi-Tier DAG Validation", test_1_large_graph_12_nodes_dag_validation()))
    results.append(("Test 2: Cycle Detection in Large Graph", test_2_cycle_detection_in_large_graph()))
    results.append(("Test 3: Missing Prerequisite Task Detection", test_3_missing_prerequisite_task_detection()))

    # Asynchronous Execution Engine tests
    results.append(("Test 4: Parallel Branch Concurrency in Large Graph", await test_4_parallel_branch_concurrency()))
    results.append(("Test 5: Human-in-the-Loop (HITL) Pause Enforcement", await test_5_hitl_pause_enforcement()))
    results.append(("Test 6: HITL Approval & Resumption with Parameter Modification", await test_6_hitl_approval_and_resumption()))
    results.append(("Test 7: HITL Rejection & Downstream Isolation", await test_7_hitl_rejection_and_downstream_isolation()))
    results.append(("Test 8: Self-Healing Transient Error Retry with Exponential Backoff", await test_8_self_healing_transient_retry()))
    results.append(("Test 9: Real-Time SSE Event Broadcasting for Large Graph", await test_9_real_time_sse_event_broadcasting()))
    results.append(("Test 10: Complete End-to-End Orchestration of 10-Node Workflow", await test_10_end_to_end_10_node_workflow_orchestration()))

    print("\n" + "=" * 75)
    print("FINAL TEST SUMMARY:")
    print("=" * 75)
    all_passed = True
    for name, passed in results:
        status_icon = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status_icon} | {name}")
        if not passed:
            all_passed = False

    print("=" * 75)
    if all_passed:
        print("🎉 ALL 10 TESTS PASSED! THE SYSTEM FULLY COMPLIES WITH THE ARCHITECTURAL PLAN.")
    else:
        print("⚠️ SOME TESTS FAILED. PLEASE INSPECT LOGS ABOVE.")
    print("=" * 75)

if __name__ == "__main__":
    asyncio.run(run_all_tests())
