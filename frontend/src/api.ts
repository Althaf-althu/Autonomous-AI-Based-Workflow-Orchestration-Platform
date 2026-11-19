import { Workflow } from './types';

const API_BASE = '/api';

export async function createWorkflow(objective: string): Promise<Workflow> {
  const res = await fetch(`${API_BASE}/workflows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ objective }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to create workflow' }));
    throw new Error(err.detail || 'Failed to create workflow');
  }
  return res.json();
}

export async function getWorkflow(id: string): Promise<Workflow> {
  const res = await fetch(`${API_BASE}/workflows/${id}`);
  if (!res.ok) throw new Error('Workflow not found');
  return res.json();
}

export async function listWorkflows(): Promise<Workflow[]> {
  const res = await fetch(`${API_BASE}/workflows`);
  if (!res.ok) throw new Error('Failed to list workflows');
  return res.json();
}

export async function controlWorkflow(id: string, action: 'start' | 'stop' | 'pause' | 'resume'): Promise<any> {
  const res = await fetch(`${API_BASE}/workflows/${id}/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error(`Failed to ${action} workflow`);
  return res.json();
}

export async function approveTask(
  workflowId: string,
  taskId: string,
  decision: 'approve' | 'reject',
  editedPayload?: Record<string, any>
): Promise<any> {
  const res = await fetch(`${API_BASE}/workflows/${workflowId}/tasks/${taskId}/approval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision, edited_payload: editedPayload }),
  });
  if (!res.ok) throw new Error(`Failed to submit approval`);
  return res.json();
}

export function connectWorkflowSSE(
  workflowId: string,
  onEvent: (event: string, data: any) => void
): () => void {
  const eventSource = new EventSource(`${API_BASE}/workflows/${workflowId}/stream`);

  const eventTypes = [
    'connected',
    'workflow_started',
    'task_started',
    'task_progress',
    'task_completed',
    'task_retrying',
    'task_failed',
    'approval_needed',
    'task_approved',
    'task_rejected',
    'workflow_paused',
    'workflow_resumed',
    'workflow_completed',
  ];

  eventTypes.forEach((type) => {
    eventSource.addEventListener(type, (e: MessageEvent) => {
      try {
        const parsed = JSON.parse(e.data);
        onEvent(type, parsed);
      } catch (err) {
        console.error('SSE JSON parse error:', err);
      }
    });
  });

  eventSource.onerror = (e) => {
    console.warn('SSE connection closed or reconnecting...', e);
  };

  return () => {
    eventSource.close();
  };
}
