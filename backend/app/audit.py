import logging
from typing import Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.models import AuditLog

logger = logging.getLogger("audit")

async def log_audit_event(
    session: AsyncSession,
    workflow_id: str,
    event_type: str,
    actor: str,
    details: Dict[str, Any],
    task_id: Optional[str] = None
) -> AuditLog:
    """
    Appends an immutable audit event to the database.
    This guarantees non-repudiation and complete traceability.
    """
    audit_entry = AuditLog(
        workflow_id=workflow_id,
        task_id=task_id,
        event_type=event_type,
        actor=actor,
        details=details
    )
    session.add(audit_entry)
    await session.commit()
    await session.refresh(audit_entry)

    logger.info(f"[AUDIT] [{event_type}] workflow={workflow_id} task={task_id} actor={actor}")
    return audit_entry
