export type WorkflowStatus = 'planning' | 'running' | 'paused' | 'waiting_approval' | 'completed' | 'failed';

export type TaskStatus = 'pending' | 'running' | 'paused' | 'waiting_approval' | 'retrying' | 'completed' | 'failed';

export interface Task {
  id: string;
  workflow_id: string;
  title: string;
  description?: string;
  tool_name: string;
  depends_on: string[];
  status: TaskStatus;
  progress: number;
  requires_approval: boolean;
  retry_count: number;
  max_retries: number;
  input_payload: Record<string, any>;
  output_payload: Record<string, any>;
  summary?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  workflow_id: string;
  task_id?: string;
  event_type: string;
  actor: string;
  details: Record<string, any>;
  created_at: string;
}

export interface Workflow {
  id: string;
  objective: string;
  status: WorkflowStatus;
  created_at: string;
  updated_at: string;
  tasks: Task[];
  audit_logs: AuditLog[];
}
