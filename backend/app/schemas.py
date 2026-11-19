from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

# ------------------------------------------------------------------------------
# Workflow Schemas
# ------------------------------------------------------------------------------
class WorkflowCreate(BaseModel):
    objective: str = Field(..., description="High-level natural language objective (e.g. 'Onboard Maya as Backend Engineer')")

class WorkflowActionRequest(BaseModel):
    action: str = Field(..., description="'start', 'pause', 'resume', or 'stop'")

# ------------------------------------------------------------------------------
# Task & Planning Schemas
# ------------------------------------------------------------------------------
class PlannedTask(BaseModel):
    id: str = Field(..., description="Unique task identifier in the DAG, e.g. 'task_1'")
    title: str = Field(..., description="Concise human-readable title")
    description: Optional[str] = Field(None, description="Detailed explanation of task goals")
    tool_name: str = Field(..., description="Name of the registered tool to execute")
    depends_on: List[str] = Field(default_factory=list, description="List of task IDs that must complete first")
    requires_approval: bool = Field(False, description="Whether this task pauses for human sign-off before executing")
    input_payload: Dict[str, Any] = Field(default_factory=dict, description="Initial parameters passed to the tool")

class DAGPlan(BaseModel):
    objective: str
    tasks: List[PlannedTask]

class TaskResponse(BaseModel):
    id: str
    workflow_id: str
    title: str
    description: Optional[str] = None
    tool_name: str
    depends_on: List[str] = []
    status: str
    progress: int
    requires_approval: bool
    retry_count: int
    max_retries: int
    input_payload: Dict[str, Any] = {}
    output_payload: Dict[str, Any] = {}
    summary: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class TaskApprovalRequest(BaseModel):
    decision: str = Field(..., description="'approve' or 'reject'")
    edited_payload: Optional[Dict[str, Any]] = Field(None, description="Optional updated payload if editing before approval")

# ------------------------------------------------------------------------------
# Audit Log Schemas
# ------------------------------------------------------------------------------
class AuditLogResponse(BaseModel):
    id: str
    workflow_id: str
    task_id: Optional[str] = None
    event_type: str
    actor: str
    details: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

# ------------------------------------------------------------------------------
# Full Workflow Response
# ------------------------------------------------------------------------------
class WorkflowResponse(BaseModel):
    id: str
    objective: str
    status: str
    created_at: datetime
    updated_at: datetime
    tasks: List[TaskResponse] = []
    audit_logs: List[AuditLogResponse] = []

    class Config:
        from_attributes = True

# ------------------------------------------------------------------------------
# Real-Time SSE Stream Events
# ------------------------------------------------------------------------------
class SSEEvent(BaseModel):
    event: str
    data: Dict[str, Any]
