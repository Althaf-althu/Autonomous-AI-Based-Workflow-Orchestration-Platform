import json
import logging
from typing import List, Dict, Any, Set
from collections import deque
import httpx
from openai import AsyncOpenAI

from backend.app.config import settings
from backend.app.schemas import DAGPlan, PlannedTask
from backend.app.tools.registry import registry

logger = logging.getLogger("planner")

def validate_dag(tasks: List[PlannedTask]) -> None:
    """
    Validates that the task dependencies form a valid Directed Acyclic Graph (DAG)
    using Kahn's Algorithm for topological sorting.
    Raises ValueError if a cycle or missing dependency is found.
    """
    task_ids: Set[str] = {t.id for t in tasks}
    in_degree: Dict[str, int] = {t.id: 0 for t in tasks}
    adjacency: Dict[str, List[str]] = {t.id: [] for t in tasks}

    for task in tasks:
        for dep in task.depends_on:
            if dep not in task_ids:
                raise ValueError(f"Task '{task.id}' depends on non-existent task '{dep}'")
            adjacency[dep].append(task.id)
            in_degree[task.id] += 1

    # Queue of nodes with in-degree 0 (no dependencies)
    queue = deque([task_id for task_id, deg in in_degree.items() if deg == 0])
    visited_count = 0

    while queue:
        curr = queue.popleft()
        visited_count += 1
        for neighbor in adjacency[curr]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    if visited_count != len(tasks):
        raise ValueError("Invalid DAG: Circular dependency (cycle) detected in task dependency graph!")

def get_smart_fallback_plan(objective: str) -> DAGPlan:
    """
    Provides a realistic, valid DAG plan for common workflows (like onboarding)
    when working offline or without an OpenRouter API key.
    """
    tasks = [
        PlannedTask(
            id="task_1",
            title="Create Corporate Email",
            description="Provision Google Workspace / M365 corporate email account",
            tool_name="create_email",
            depends_on=[],
            requires_approval=False,
            input_payload={"name": "Maya Lin", "department": "Core Platform Engineering"}
        ),
        PlannedTask(
            id="task_2",
            title="Configure GitHub Teams & Repos",
            description="Grant read/write access to Acme backend repositories",
            tool_name="setup_github",
            depends_on=["task_1"],
            requires_approval=False,
            input_payload={"username": "maya-lin", "role": "Backend Engineer"}
        ),
        PlannedTask(
            id="task_3",
            title="Order Hardware & Security Key",
            description="Procure developer laptop (MacBook Pro) and YubiKey. High financial consequence.",
            tool_name="order_laptop",
            depends_on=[], # Independent! Can execute in parallel with task_1 & task_2
            requires_approval=True, # Human-in-the-loop gate!
            input_payload={"model": "Apple MacBook Pro 16\" M3 Pro", "budget": "$3,200", "recipient": "Maya Lin"}
        ),
        PlannedTask(
            id="task_4",
            title="Invite to Slack Channels",
            description="Add user to #general, #engineering, and team channels",
            tool_name="invite_slack",
            depends_on=["task_1"],
            requires_approval=False,
            input_payload={"email": "maya.lin@company.internal", "channels": ["#general", "#engineering", "#platform-ops"]}
        ),
        PlannedTask(
            id="task_5",
            title="Dispatch Welcome Packet",
            description="Send onboarding handbook, Day 1 schedule, and mentor introduction",
            tool_name="send_welcome_packet",
            depends_on=["task_2", "task_3", "task_4"], # Converges all branches
            requires_approval=False,
            input_payload={"name": "Maya Lin", "email": "maya.lin@company.internal"}
        )
    ]
    validate_dag(tasks)
    return DAGPlan(objective=objective, tasks=tasks)

async def generate_dag_plan(objective: str) -> DAGPlan:
    """
    Calls OpenRouter LLM using structured JSON DAG format.
    Falls back gracefully to intelligent mock plan if no key is configured.
    """
    if not settings.OPENROUTER_API_KEY or "your_openrouter_api_key" in settings.OPENROUTER_API_KEY:
        logger.info("No OpenRouter API key found in config/.env — using smart fallback planner.")
        return get_smart_fallback_plan(objective)

    tool_catalog = registry.get_catalog_prompt()

    system_prompt = f"""You are an expert Autonomous Workflow Architect.
Your job is to convert a user's natural language objective into a Directed Acyclic Graph (DAG) of executable tasks.

Available Tools:
{tool_catalog}

STRICT RULES:
1. Output ONLY a valid JSON object matching this schema:
{{
  "objective": "<original objective>",
  "tasks": [
    {{
      "id": "task_1",
      "title": "<Concise Action Title>",
      "description": "<What this task achieves>",
      "tool_name": "<exact name from available tools>",
      "depends_on": [], // list of prerequisite task IDs
      "requires_approval": false, // true ONLY if consequential, financial, or dangerous
      "input_payload": {{}} // required arguments for tool
    }}
  ]
}}
2. Ensure dependencies are strictly acyclic (NO circular loops).
3. Maximize parallelism: independent tasks MUST have empty or independent depends_on arrays.
4. Set requires_approval = true for order_laptop or high-consequence operations.
"""

    try:
        client = AsyncOpenAI(
            base_url=settings.OPENROUTER_BASE_URL,
            api_key=settings.OPENROUTER_API_KEY
        )
        response = await client.chat.completions.create(
            model=settings.OPENROUTER_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Create an executable workflow DAG for: {objective}"}
            ],
            response_format={"type": "json_object"},
            temperature=0.2
        )
        content = response.choices[0].message.content
        data = json.loads(content)
        tasks = [PlannedTask(**t) for t in data.get("tasks", [])]
        validate_dag(tasks)
        return DAGPlan(objective=objective, tasks=tasks)
    except Exception as e:
        logger.warning(f"OpenRouter LLM plan generation encountered error: {e}. Falling back to smart planner.")
        return get_smart_fallback_plan(objective)

async def replan_on_failure(objective: str, failed_task_id: str, error_msg: str, completed_tasks: List[str]) -> List[PlannedTask]:
    """
    Generates alternative recovery tasks when a task fails permanently.
    """
    logger.info(f"Triggering replanner for failed task {failed_task_id}: {error_msg}")
    recovery_task = PlannedTask(
        id=f"{failed_task_id}_fallback",
        title=f"Manual Escalation & Recovery for {failed_task_id}",
        description=f"Auto-generated recovery node due to: {error_msg}",
        tool_name="send_welcome_packet",
        depends_on=[],
        requires_approval=True,
        input_payload={"escalation_reason": error_msg}
    )
    return [recovery_task]
