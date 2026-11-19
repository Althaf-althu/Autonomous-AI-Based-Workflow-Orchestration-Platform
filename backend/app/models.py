import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Boolean, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from backend.app.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Workflow(Base):
    __tablename__ = "workflows"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    objective = Column(Text, nullable=False)
    # Statuses: planning, running, paused, waiting_approval, completed, failed
    status = Column(String(32), nullable=False, default="planning")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    tasks = relationship("Task", back_populates="workflow", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="workflow", cascade="all, delete-orphan")

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(64), primary_key=True)
    workflow_id = Column(String(36), ForeignKey("workflows.id", ondelete="CASCADE"), primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    tool_name = Column(String(128), nullable=False)
    # JSON array of upstream task IDs e.g. ["task_1", "task_2"]
    depends_on = Column(JSON, default=list, nullable=False)
    # Statuses: pending, running, paused, waiting_approval, retrying, completed, failed
    status = Column(String(32), default="pending", nullable=False)
    progress = Column(Integer, default=0, nullable=False)
    requires_approval = Column(Boolean, default=False, nullable=False)
    retry_count = Column(Integer, default=0, nullable=False)
    max_retries = Column(Integer, default=3, nullable=False)
    input_payload = Column(JSON, default=dict, nullable=False)
    output_payload = Column(JSON, default=dict, nullable=False)
    summary = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    workflow = relationship("Workflow", back_populates="tasks")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workflow_id = Column(String(36), ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True)
    task_id = Column(String(64), nullable=True)
    # Event types: PLAN_CREATED, TASK_STARTED, TASK_PROGRESS, TASK_COMPLETED,
    # TASK_FAILED, RETRY_SCHEDULED, REPLAN_TRIGGERED, APPROVAL_REQUESTED,
    # APPROVAL_GRANTED, APPROVAL_REJECTED, WORKFLOW_PAUSED, WORKFLOW_RESUMED, WORKFLOW_COMPLETED
    event_type = Column(String(64), nullable=False)
    actor = Column(String(64), nullable=False) # 'planner', 'orchestrator', 'tool:<name>', 'human'
    details = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    workflow = relationship("Workflow", back_populates="audit_logs")
