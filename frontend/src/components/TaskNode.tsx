import React from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  Mail,
  Github,
  MessageSquare,
  Laptop,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  ShieldAlert,
  PauseCircle,
  Cloud,
  Globe,
  Box,
  Server,
  Activity,
  FileCheck2,
  Lock
} from 'lucide-react';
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
        return <Github className="w-4 h-4 text-[#FAF7F2]" />;
      case 'invite_slack':
        return <MessageSquare className="w-4 h-4 text-[#D4A373]" />;
      case 'order_laptop':
        return <Laptop className="w-4 h-4 text-[#C28E52]" />;
      case 'provision_vpc':
        return <Cloud className="w-4 h-4 text-[#DEB887]" />;
      case 'setup_dns':
        return <Globe className="w-4 h-4 text-[#D4A373]" />;
      case 'build_container':
        return <Box className="w-4 h-4 text-[#C28E52]" />;
      case 'deploy_service':
        return <Server className="w-4 h-4 text-[#DEB887]" />;
      case 'run_smoke_tests':
        return <Activity className="w-4 h-4 text-[#8CD19D]" />;
      case 'generate_audit_report':
        return <FileCheck2 className="w-4 h-4 text-[#C28E52]" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-[#FAF7F2]" />;
    }
  };

  const getStatusBadge = () => {
    switch (task.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#3F8A58]/20 text-[#8CD19D] border border-[#3F8A58]/40 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CD19D]"></span> Done
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#C28E52]/25 text-[#DEB887] border border-[#C28E52]/50 shadow-[0_0_12px_rgba(194,142,82,0.3)] animate-pulse">
            <RefreshCw className="w-2.5 h-2.5 animate-spin" /> {task.progress}%
          </span>
        );
      case 'waiting_approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#E5A044]/25 text-[#FAD596] border border-[#E5A044]/60 shadow-[0_0_14px_rgba(229,160,68,0.35)] animate-pulse">
            <Lock className="w-2.5 h-2.5 text-[#E5A044]" /> Sign-off
          </span>
        );
      case 'retrying':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/50 shadow-sm">
            <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Retry #{task.retry_count}
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#221B16] text-[#C2B5A5] border border-[#382C22]">
            <PauseCircle className="w-2.5 h-2.5" /> Paused
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#C85547]/25 text-[#F29B91] border border-[#C85547]/60 shadow-sm">
            <AlertTriangle className="w-2.5 h-2.5" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#1A1511] text-[#8E8071] border border-[#2E241C]">
            <Clock className="w-2.5 h-2.5" /> Pending
          </span>
        );
    }
  };

  const getBorderColor = () => {
    if (isSelected) return 'border-[#DEB887] ring-1 ring-[#DEB887] shadow-[0_0_24px_rgba(222,184,135,0.35),inset_0_1px_0_rgba(255,255,255,0.15)]';
    if (task.status === 'running') return 'border-[#DEB887] shadow-[0_0_24px_rgba(222,184,135,0.25),inset_0_1px_0_rgba(255,255,255,0.1)]';
    if (task.status === 'waiting_approval') return 'border-[#E5A044] shadow-[0_0_24px_rgba(229,160,68,0.3),inset_0_1px_0_rgba(255,255,255,0.1)]';
    if (task.status === 'completed') return 'border-[#3F8A58]/60 hover:border-[#3F8A58]';
    if (task.status === 'failed') return 'border-[#C85547]/80';
    return 'border-[#2D231B] hover:border-[#4D3E30]';
  };

  return (
    <div
      onClick={() => onSelect && onSelect(task)}
      className={`group relative w-[290px] rounded-xl bg-[#14100C]/95 backdrop-blur-md border ${getBorderColor()} p-3.5 transition-all duration-200 cursor-pointer shadow-[0_12px_28px_-8px_rgba(0,0,0,0.7)] hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(194,142,82,0.15)]`}
    >
      {/* React Flow Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-[#DEB887] !border-2 !border-[#14100C] hover:!bg-[#FFFFFF] transition-colors"
      />

      {/* Top Consequential Action Bar (When requires_approval) */}
      {task.requires_approval && (
        <div className="mb-2 px-2 py-0.5 rounded-md bg-[#E5A044]/15 border border-[#E5A044]/35 flex items-center justify-between">
          <span className="text-[9px] font-mono tracking-widest text-[#FAD596] uppercase flex items-center gap-1 font-semibold">
            <Lock className="w-2.5 h-2.5 text-[#E5A044]" /> Consequential Action
          </span>
          <span className="text-[9px] font-mono text-[#E5A044] font-bold">HITL GATE</span>
        </div>
      )}

      {/* Header: Tool icon + Title + Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-lg bg-[#1E1813] border border-[#33271E] shrink-0 group-hover:border-[#4A392C] transition-colors shadow-inner">
            {getToolIcon()}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13px] font-bold text-[#FAF7F2] tracking-tight truncate leading-tight group-hover:text-white transition-colors">
              {task.title}
            </h4>
            <span className="text-[10px] font-mono text-[#8E8071] truncate block tracking-wide">
              {task.tool_name}
            </span>
          </div>
        </div>
        <div className="shrink-0">{getStatusBadge()}</div>
      </div>

      {/* Live Progress Bar (when running or retrying) */}
      {(task.status === 'running' || task.status === 'retrying') && (
        <div className="w-full bg-[#1C1611] h-1.5 rounded-full overflow-hidden my-2 border border-[#2E241C]">
          <div
            className="bg-gradient-to-r from-[#C28E52] via-[#DEB887] to-[#FFFFFF] h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(222,184,135,0.6)]"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}

      {/* Summary / Phase Output Note */}
      <div className="mt-2 pt-2 border-t border-[#231A14] text-[10.5px] leading-relaxed">
        {task.summary ? (
          <span className="text-[#8CD19D] font-mono font-medium line-clamp-2">✓ {task.summary}</span>
        ) : task.error_message ? (
          <span className="text-[#F29B91] font-mono font-medium line-clamp-2">✕ {task.error_message}</span>
        ) : task.requires_approval && task.status === 'waiting_approval' ? (
          <span className="text-[#FAD596] font-medium flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-[#E5A044] shrink-0" />
            <span>Execution paused: awaiting operator sign-off</span>
          </span>
        ) : (
          <span className="text-[#8E8071] line-clamp-1">{task.description || 'Waiting for upstream prerequisites'}</span>
        )}
      </div>

      {/* Footer Metadata */}
      <div className="mt-2 pt-1.5 border-t border-[#1C1611] flex items-center justify-between text-[9px] font-mono text-[#736556]">
        <span>ID: {task.id.slice(0, 10)}</span>
        <span>{task.depends_on.length > 0 ? `${task.depends_on.length} upstream deps` : 'root node'}</span>
      </div>

      {/* React Flow Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-[#DEB887] !border-2 !border-[#14100C] hover:!bg-[#FFFFFF] transition-colors"
      />
    </div>
  );
};
