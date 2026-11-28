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
        return <Github className="w-4 h-4 text-[#FFFFFF]" />;
      case 'invite_slack':
        return <MessageSquare className="w-4 h-4 text-[#D4A373]" />;
      case 'order_laptop':
        return <Laptop className="w-4 h-4 text-[#C28E52]" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-[#FAF7F2]" />;
    }
  };

  const getStatusBadge = () => {
    switch (task.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#3F8A58]/20 text-[#8CD19D] border border-[#3F8A58]/40 shadow-sm">
            <CheckCircle2 className="w-3 h-3" /> Done
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C28E52]/25 text-[#DEB887] border border-[#C28E52]/50 animate-pulse shadow-sm">
            <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
          </span>
        );
      case 'waiting_approval':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E5A044]/25 text-[#FAD596] border border-[#E5A044]/50 animate-pulse shadow-sm">
            <ShieldAlert className="w-3 h-3 text-[#E5A044]" /> Sign-off
          </span>
        );
      case 'retrying':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/40">
            <RefreshCw className="w-3 h-3 animate-spin" /> Retry #{task.retry_count}
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#2A241E] text-[#D8CEBF] border border-[#3D342B]">
            <PauseCircle className="w-3 h-3" /> Paused
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C85547]/25 text-[#F29B91] border border-[#C85547]/50">
            <AlertTriangle className="w-3 h-3" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#221D18] text-[#A89B8C] border border-[#332C25]">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  const getBorderColor = () => {
    if (isSelected) return 'border-[#DEB887] ring-2 ring-[#C28E52]/50 shadow-[0_0_20px_rgba(222,184,135,0.3)]';
    if (task.status === 'running') return 'border-[#DEB887] shadow-[0_0_20px_rgba(222,184,135,0.25)]';
    if (task.status === 'waiting_approval') return 'border-[#E5A044] shadow-[0_0_20px_rgba(229,160,68,0.3)]';
    if (task.status === 'completed') return 'border-[#3F8A58]/60';
    if (task.status === 'failed') return 'border-[#C85547]/80';
    return 'border-[#2E2721] hover:border-[#42372E]';
  };

  return (
    <div
      onClick={() => onSelect && onSelect(task)}
      className={`relative w-[280px] rounded-2xl bg-[#181512]/95 backdrop-blur-md border ${getBorderColor()} p-4 transition-all duration-200 cursor-pointer shadow-2xl`}
    >
      {/* React Flow Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3.5 h-3.5 !bg-[#DEB887] !border-2 !border-[#181512] hover:!bg-[#FFFFFF] transition-colors"
      />

      {/* Header: Tool icon + Title + Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-[#221D17] border border-[#3A3026] shrink-0">
            {getToolIcon()}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13px] font-bold text-[#FFFFFF] truncate leading-tight">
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
        <div className="w-full bg-[#241E18] h-1.5 rounded-full overflow-hidden my-2.5">
          <div
            className="bg-gradient-to-r from-[#C28E52] via-[#DEB887] to-[#FFFFFF] h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(222,184,135,0.5)]"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}

      {/* Summary / Phase Output Note */}
      <div className="mt-2.5 pt-2.5 border-t border-[#2A231C] text-[11px] text-[#D8CEBF] line-clamp-2">
        {task.summary ? (
          <span className="text-[#8CD19D] font-medium">✓ {task.summary}</span>
        ) : task.error_message ? (
          <span className="text-[#F29B91] font-medium">{task.error_message}</span>
        ) : task.requires_approval && task.status === 'waiting_approval' ? (
          <span className="text-[#FAD596] font-medium">⚠️ Step requires human sign-off</span>
        ) : (
          <span className="text-[#A89B8C]">{task.description || 'Waiting for upstream prerequisites'}</span>
        )}
      </div>

      {/* React Flow Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3.5 h-3.5 !bg-[#DEB887] !border-2 !border-[#181512] hover:!bg-[#FFFFFF] transition-colors"
      />
    </div>
  );
};
