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
        return <Mail className="w-4 h-4 text-[#F5B35C]" />;
      case 'setup_github':
        return <Github className="w-4 h-4 text-[#E87459]" />;
      case 'invite_slack':
        return <MessageSquare className="w-4 h-4 text-[#89A6D2]" />;
      case 'order_laptop':
        return <Laptop className="w-4 h-4 text-[#F5B35C]" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-[#FDF8F0]" />;
    }
  };

  const getStatusBadge = () => {
    switch (task.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#4EAA77]/20 text-[#8CE3B1] border border-[#4EAA77]/40 shadow-sm">
            <CheckCircle2 className="w-3 h-3" /> Done
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F5B35C]/20 text-[#F5B35C] border border-[#F5B35C]/40 animate-pulse shadow-sm">
            <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
          </span>
        );
      case 'waiting_approval':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E87459]/25 text-[#FFC4B3] border border-[#E87459]/50 animate-pulse shadow-sm">
            <ShieldAlert className="w-3 h-3 text-[#E87459]" /> Sign-off Needed
          </span>
        );
      case 'retrying':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D95866]/20 text-[#FFB3BE] border border-[#D95866]/40">
            <RefreshCw className="w-3 h-3 animate-spin" /> Retry #{task.retry_count}
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#362752] text-[#D0C4E0] border border-[#4B3673]">
            <PauseCircle className="w-3 h-3" /> Paused
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D8585C]/25 text-[#FFB3B6] border border-[#D8585C]/50">
            <AlertTriangle className="w-3 h-3" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#1F1733] text-[#A394B8] border border-[#352654]">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  const getBorderColor = () => {
    if (isSelected) return 'border-[#F5B35C] ring-2 ring-[#F5B35C]/50 shadow-[0_0_20px_rgba(245,179,92,0.35)]';
    if (task.status === 'running') return 'border-[#F5B35C] shadow-[0_0_20px_rgba(245,179,92,0.3)]';
    if (task.status === 'waiting_approval') return 'border-[#E87459] shadow-[0_0_20px_rgba(232,116,89,0.35)]';
    if (task.status === 'completed') return 'border-[#4EAA77]/60';
    if (task.status === 'failed') return 'border-[#D8585C]/80 shadow-[0_0_15px_rgba(216,88,92,0.3)]';
    return 'border-[#362752] hover:border-[#523B7D]';
  };

  return (
    <div
      onClick={() => onSelect && onSelect(task)}
      className={`relative w-[280px] rounded-2xl bg-[#1B132C]/95 backdrop-blur-md border ${getBorderColor()} p-4 transition-all duration-200 cursor-pointer shadow-2xl`}
    >
      {/* React Flow Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3.5 h-3.5 !bg-[#F5B35C] !border-2 !border-[#1B132C] hover:!bg-[#FFFFFF] transition-colors"
      />

      {/* Header: Tool icon + Title + Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-[#261A3E] border border-[#422F6A] shrink-0">
            {getToolIcon()}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13px] font-bold text-[#FFFFFF] truncate leading-tight">
              {task.title}
            </h4>
            <span className="text-[11px] font-mono text-[#A394B8] truncate block">
              {task.tool_name}
            </span>
          </div>
        </div>
        <div className="shrink-0">{getStatusBadge()}</div>
      </div>

      {/* Live Progress Bar (when running or retrying) */}
      {(task.status === 'running' || task.status === 'retrying') && (
        <div className="w-full bg-[#261A3E] h-1.5 rounded-full overflow-hidden my-2.5">
          <div
            className="bg-gradient-to-r from-[#F5B35C] via-[#E87459] to-[#FFFFFF] h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(245,179,92,0.5)]"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}

      {/* Summary / Phase Output Note */}
      <div className="mt-2.5 pt-2.5 border-t border-[#2F214B] text-[11px] text-[#E0D8ED] line-clamp-2">
        {task.summary ? (
          <span className="text-[#8CE3B1] font-medium">✓ {task.summary}</span>
        ) : task.error_message ? (
          <span className="text-[#FFB3B6] font-medium">{task.error_message}</span>
        ) : task.requires_approval && task.status === 'waiting_approval' ? (
          <span className="text-[#FFC4B3] font-medium">⚠️ Consequential step requires human sign-off</span>
        ) : (
          <span className="text-[#A394B8]">{task.description || 'Waiting for upstream prerequisites'}</span>
        )}
      </div>

      {/* React Flow Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3.5 h-3.5 !bg-[#F5B35C] !border-2 !border-[#1B132C] hover:!bg-[#FFFFFF] transition-colors"
      />
    </div>
  );
};
