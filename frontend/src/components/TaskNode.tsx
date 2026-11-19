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
        return <Mail className="w-4 h-4 text-sky-400" />;
      case 'setup_github':
        return <Github className="w-4 h-4 text-purple-400" />;
      case 'invite_slack':
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      case 'order_laptop':
        return <Laptop className="w-4 h-4 text-amber-400" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-indigo-400" />;
    }
  };

  const getStatusBadge = () => {
    switch (task.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" /> Done
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
          </span>
        );
      case 'waiting_approval':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse">
            <ShieldAlert className="w-3 h-3 text-amber-400" /> Sign-off Needed
          </span>
        );
      case 'retrying':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20">
            <RefreshCw className="w-3 h-3 animate-spin" /> Retry #{task.retry_count}
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-500/15 text-slate-300 border border-slate-500/30">
            <PauseCircle className="w-3 h-3" /> Paused
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-3 h-3" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  const getBorderColor = () => {
    if (isSelected) return 'border-indigo-500 ring-2 ring-indigo-500/30';
    if (task.status === 'running') return 'border-indigo-500/60 shadow-[0_0_15px_rgba(99,102,241,0.25)]';
    if (task.status === 'waiting_approval') return 'border-amber-500/70 shadow-[0_0_15px_rgba(245,158,11,0.25)]';
    if (task.status === 'completed') return 'border-emerald-500/40';
    if (task.status === 'failed') return 'border-rose-500/60 shadow-[0_0_15px_rgba(244,63,94,0.25)]';
    return 'border-slate-800 hover:border-slate-700';
  };

  return (
    <div
      onClick={() => onSelect && onSelect(task)}
      className={`relative w-[280px] rounded-xl bg-[#111827] border ${getBorderColor()} p-3.5 transition-all duration-200 cursor-pointer shadow-lg`}
    >
      {/* React Flow Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-slate-600 !border-2 !border-[#111827] hover:!bg-indigo-400 transition-colors"
      />

      {/* Header: Tool icon + Title + Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 shrink-0">
            {getToolIcon()}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13px] font-semibold text-slate-100 truncate leading-tight">
              {task.title}
            </h4>
            <span className="text-[11px] font-mono text-slate-400 truncate block">
              {task.tool_name}
            </span>
          </div>
        </div>
        <div className="shrink-0">{getStatusBadge()}</div>
      </div>

      {/* Live Progress Bar (when running or retrying) */}
      {(task.status === 'running' || task.status === 'retrying') && (
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-2">
          <div
            className="bg-gradient-to-r from-indigo-500 to-sky-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}

      {/* Summary / Phase Output Note */}
      <div className="mt-2 pt-2 border-t border-slate-800/70 text-[11px] text-slate-300 line-clamp-2">
        {task.summary ? (
          <span className="text-emerald-300/90 font-medium">✓ {task.summary}</span>
        ) : task.error_message ? (
          <span className="text-rose-300 font-medium">{task.error_message}</span>
        ) : task.requires_approval && task.status === 'waiting_approval' ? (
          <span className="text-amber-300 font-medium">⚠️ Consequential step requires human sign-off</span>
        ) : (
          <span className="text-slate-400">{task.description || 'Waiting for upstream prerequisites'}</span>
        )}
      </div>

      {/* React Flow Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-slate-600 !border-2 !border-[#111827] hover:!bg-indigo-400 transition-colors"
      />
    </div>
  );
};
