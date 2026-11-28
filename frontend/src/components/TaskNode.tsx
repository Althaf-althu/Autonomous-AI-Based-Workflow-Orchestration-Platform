import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Mail, Github, MessageSquare, Laptop, CheckCircle2, AlertTriangle, Clock, RefreshCw, ShieldAlert, PauseCircle } from 'lucide-react';
import { Task } from '../types';

interface TaskNodeProps {
  data: {
    task: Task;
    isSelected?: boolean;
    onSelect?: (task: Task) => void;
  };
}

export const TaskNode: React.FC<TaskNodeProps> = ({ data }) => {
  const { task, isSelected, onSelect } = data;

  const getToolIcon = () => {
    switch (task.tool_name) {
      case 'create_email':
        return <Mail className="w-4 h-4 text-[#DEB887]" />;
      case 'setup_github':
        return <Github className="w-4 h-4 text-[#E6C294]" />;
      case 'invite_slack':
        return <MessageSquare className="w-4 h-4 text-[#8CD19D]" />;
      case 'order_laptop':
        return <Laptop className="w-4 h-4 text-[#E5A044]" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-[#C28E52]" />;
    }
  };

  const getStatusBadge = () => {
    switch (task.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#3F8A58]/15 text-[#8CD19D] border border-[#3F8A58]/30">
            <CheckCircle2 className="w-3 h-3" /> Done
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#C28E52]/20 text-[#DEB887] border border-[#C28E52]/40 animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
          </span>
        );
      case 'waiting_approval':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E5A044]/20 text-[#FAD596] border border-[#E5A044]/40 animate-pulse">
            <ShieldAlert className="w-3 h-3 text-[#E5A044]" /> Sign-off Needed
          </span>
        );
      case 'retrying':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#D97736]/20 text-[#F5B888] border border-[#D97736]/30">
            <RefreshCw className="w-3 h-3 animate-spin" /> Retry #{task.retry_count}
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#332C25] text-[#D8CEBF] border border-[#4D4238]">
            <PauseCircle className="w-3 h-3" /> Paused
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/30">
            <AlertTriangle className="w-3 h-3" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#1F1B17] text-[#A89B8C] border border-[#332C25]">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  const getBorderColor = () => {
    if (isSelected) return 'border-[#DEB887] ring-2 ring-[#C28E52]/50 shadow-[0_0_15px_rgba(222,184,135,0.25)]';
    if (task.status === 'running') return 'border-[#C28E52] shadow-[0_0_15px_rgba(194,142,82,0.3)]';
    if (task.status === 'waiting_approval') return 'border-[#E5A044]/80 shadow-[0_0_15px_rgba(229,160,68,0.3)]';
    if (task.status === 'completed') return 'border-[#3F8A58]/50';
    if (task.status === 'failed') return 'border-[#C85547]/70 shadow-[0_0_15px_rgba(200,85,71,0.25)]';
    return 'border-[#332C25] hover:border-[#4D4238]';
  };

  return (
    <div
      onClick={() => onSelect && onSelect(task)}
      className={`relative w-[280px] rounded-xl bg-[#1A1713] border ${getBorderColor()} p-3.5 transition-all duration-200 cursor-pointer shadow-xl`}
    >
      {/* React Flow Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3.5 h-3.5 !bg-[#C28E52] !border-2 !border-[#1A1713] hover:!bg-[#FFFFFF] transition-colors"
      />

      {/* Header: Tool icon + Title + Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#241F1A] border border-[#3D342B] shrink-0">
            {getToolIcon()}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13px] font-semibold text-[#FBF8F3] truncate leading-tight">
              {task.title}
            </h4>
            <span className="text-[11px] font-mono text-[#A89B8C] truncate block">
              {task.tool_name}
            </span>
          </div>
        </div>
        <div className="shrink-0">{getStatusBadge()}</div>
      </div>

      {/* Live Progress Bar (when running or retrying) */}
      {(task.status === 'running' || task.status === 'retrying') && (
        <div className="w-full bg-[#241F1A] h-1.5 rounded-full overflow-hidden my-2">
          <div
            className="bg-gradient-to-r from-[#C28E52] via-[#DEB887] to-[#FFFFFF] h-full rounded-full transition-all duration-300"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}

      {/* Summary / Phase Output Note */}
      <div className="mt-2 pt-2 border-t border-[#2D2620] text-[11px] text-[#D8CEBF] line-clamp-2">
        {task.summary ? (
          <span className="text-[#8CD19D] font-medium">✓ {task.summary}</span>
        ) : task.error_message ? (
          <span className="text-[#F29B91] font-medium">{task.error_message}</span>
        ) : task.requires_approval && task.status === 'waiting_approval' ? (
          <span className="text-[#FAD596] font-medium">⚠️ Consequential step requires human sign-off</span>
        ) : (
          <span className="text-[#A89B8C]">{task.description || 'Waiting for upstream prerequisites'}</span>
        )}
      </div>

      {/* React Flow Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3.5 h-3.5 !bg-[#C28E52] !border-2 !border-[#1A1713] hover:!bg-[#FFFFFF] transition-colors"
      />
    </div>
  );
};
