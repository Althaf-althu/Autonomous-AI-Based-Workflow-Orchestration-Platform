import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  AlertTriangle,
  Terminal,
  Check,
  Ban,
  Lock,
  ChevronRight,
  Database
} from 'lucide-react';
import { Task, AuditLog } from '../types';

interface LiveExecutionFeedProps {
  tasks: Task[];
  auditLogs: AuditLog[];
  selectedTask: Task | null;
  onSelectTask: (task: Task) => void;
  onApprove: (taskId: string, editedPayload?: Record<string, any>) => Promise<void>;
  onReject: (taskId: string) => Promise<void>;
  workflowStatus: string;
}

export const LiveExecutionFeed: React.FC<LiveExecutionFeedProps> = ({
  tasks,
  auditLogs,
  selectedTask,
  onSelectTask,
  onApprove,
  onReject,
  workflowStatus,
}) => {
  const [viewMode, setViewMode] = useState<'story' | 'audit'>('story');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Auto-scroll when new tasks/logs change
  useEffect(() => {
    if (viewMode === 'story' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [tasks, auditLogs, viewMode]);

  const handleApproveClick = async (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    setActionLoadingId(taskId);
    try {
      await onApprove(taskId);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectClick = async (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    setActionLoadingId(taskId);
    try {
      await onReject(taskId);
    } finally {
      setActionLoadingId(null);
    }
  };

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const runningCount = tasks.filter((t) => t.status === 'running' || t.status === 'retrying').length;
  const waitingApprovalCount = tasks.filter((t) => t.status === 'waiting_approval').length;

  return (
    <div className="h-full flex flex-col bg-[#110E0B] border-l border-[#241C15] text-[#FAF7F2] select-text overflow-hidden">
      {/* Panel Header */}
      <div className="p-3.5 border-b border-[#241C15] bg-[#16120E]/95 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-[#C28E52]/20 border border-[#C28E52]/40 text-[#DEB887] flex items-center justify-center shadow-inner">
              <Activity className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white tracking-wider uppercase font-sans">
                {viewMode === 'audit' ? 'Immutable Audit Ledger' : 'Live Execution Stream'}
              </h3>
              <p className="text-[10px] text-[#8E8071] font-mono">
                {tasks.length} total tasks · real-time SSE stream
              </p>
            </div>
          </div>

          {/* View Mode Toggle: Live Story | Audit */}
          <div className="flex items-center bg-[#1C1611] p-0.5 rounded-lg border border-[#2E241C] text-[10px] font-mono">
            <button
              onClick={() => setViewMode('story')}
              className={`px-3 py-1 rounded-md transition-all font-semibold ${
                viewMode === 'story'
                  ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] shadow-sm'
                  : 'text-[#8E8071] hover:text-[#FAF7F2]'
              }`}
            >
              Story
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-3 py-1 rounded-md transition-all font-semibold ${
                viewMode === 'audit'
                  ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] shadow-sm'
                  : 'text-[#8E8071] hover:text-[#FAF7F2]'
              }`}
            >
              Audit ({auditLogs.length})
            </button>
          </div>
        </div>

        {/* Live Status Telemetry Cards */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-lg bg-[#18130F] border border-[#261E17] shadow-inner">
            <span className="text-[#8CD19D] font-mono font-bold text-sm block">{completedCount} / {tasks.length}</span>
            <span className="text-[9px] text-[#8CD19D]/80 font-mono uppercase tracking-wider">Completed</span>
          </div>
          <div className="p-2 rounded-lg bg-[#18130F] border border-[#261E17] shadow-inner">
            <span className="text-[#DEB887] font-mono font-bold text-sm block">{runningCount}</span>
            <span className="text-[9px] text-[#DEB887]/80 font-mono uppercase tracking-wider">In Flight</span>
          </div>
          <div className={`p-2 rounded-lg border shadow-inner transition-all ${
            waitingApprovalCount > 0
              ? 'bg-[#E5A044]/20 border-[#E5A044]/50 text-[#FAD596] animate-pulse'
              : 'bg-[#18130F] border-[#261E17] text-[#8E8071]'
          }`}>
            <span className="font-mono font-bold text-sm block">{waitingApprovalCount}</span>
            <span className="text-[9px] font-mono uppercase tracking-wider">Sign-Offs</span>
          </div>
        </div>
      </div>

      {/* Main Stream Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth">
        {viewMode === 'story' ? (
          tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-[#8E8071]">
              <div className="w-12 h-12 rounded-2xl bg-[#18130F] border border-[#261E17] flex items-center justify-center text-[#5E5143] mb-3">
                <Terminal className="w-6 h-6" />
              </div>
              <p className="text-xs font-medium text-[#C2B5A5]">No Active Tasks in Pipeline</p>
              <p className="text-[11px] text-[#7A6C5D] mt-1 max-w-xs leading-relaxed">
                Enter an objective in the command deck above or open the Settings drawer (☰) to load a workflow scenario.
              </p>
            </div>
          ) : (
            <div className="p-3.5 space-y-3">
              {tasks.map((task, index) => {
                const isSelected = selectedTask?.id === task.id;
                const isWaiting = task.status === 'waiting_approval';
                const isRunning = task.status === 'running' || task.status === 'retrying';
                const isDone = task.status === 'completed';
                const isFailed = task.status === 'failed';

                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => onSelectTask(task)}
                    className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer shadow-sm ${
                      isSelected
                        ? 'border-[#DEB887] bg-[#1E1812] ring-1 ring-[#DEB887]/50 shadow-[0_0_20px_rgba(222,184,135,0.2)]'
                        : isWaiting
                        ? 'border-[#E5A044]/80 bg-[#1D170E] hover:border-[#E5A044]'
                        : isDone
                        ? 'border-[#261E17] bg-[#15110D] hover:border-[#3D3025]'
                        : isRunning
                        ? 'border-[#C28E52]/60 bg-[#1A140F] shadow-[0_0_15px_rgba(194,142,82,0.15)]'
                        : 'border-[#201A14] bg-[#120E0A] opacity-75 hover:opacity-100 hover:border-[#30261D]'
                    }`}
                  >
                    {/* Step Index & Title */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[#201A14] text-[#DEB887] font-semibold shrink-0 border border-[#2E241C]">
                          #{index + 1}
                        </span>
                        <h4 className="text-xs font-bold text-[#FAF7F2] truncate group-hover:text-white transition-colors">
                          {task.title}
                        </h4>
                      </div>

                      {/* Status Gem */}
                      <div className="shrink-0">
                        {isDone && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-medium bg-[#3F8A58]/20 text-[#8CD19D] border border-[#3F8A58]/40">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Done
                          </span>
                        )}
                        {isRunning && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-semibold bg-[#C28E52]/20 text-[#DEB887] border border-[#C28E52]/50 animate-pulse">
                            <RefreshCw className="w-2.5 h-2.5 animate-spin" /> {task.progress}%
                          </span>
                        )}
                        {isWaiting && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold bg-[#E5A044]/25 text-[#FAD596] border border-[#E5A044]/60 animate-pulse">
                            <Lock className="w-2.5 h-2.5 text-[#E5A044]" /> Sign-off
                          </span>
                        )}
                        {task.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-medium bg-[#1A140F] text-[#7A6C5D] border border-[#261E17]">
                            <Clock className="w-2.5 h-2.5" /> Queued
                          </span>
                        )}
                        {isFailed && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-semibold bg-[#C85547]/25 text-[#F29B91] border border-[#C85547]/50">
                            <AlertTriangle className="w-2.5 h-2.5" /> Failed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Step Output / Narrative */}
                    <div className="mt-2 text-[11px] leading-relaxed">
                      {task.summary ? (
                        <p className="text-[#8CD19D] font-mono bg-[#3F8A58]/10 p-2 rounded-lg border border-[#3F8A58]/25 text-[10.5px]">
                          ✓ {task.summary}
                        </p>
                      ) : task.error_message ? (
                        <p className="text-[#F29B91] bg-[#C85547]/15 p-2 rounded-lg border border-[#C85547]/30 font-mono text-[10.5px]">
                          ⚠ {task.error_message}
                        </p>
                      ) : (
                        <p className="text-[#8E8071] font-normal">
                          {task.description || 'Awaiting upstream prerequisite execution.'}
                        </p>
                      )}
                    </div>

                    {/* Upstream Dependencies */}
                    {task.depends_on.length > 0 && (
                      <div className="mt-2 flex items-center gap-1 text-[9px] text-[#7A6C5D] font-mono">
                        <span>Prereqs:</span>
                        {task.depends_on.map((d) => (
                          <span key={d} className="px-1 py-0.5 rounded bg-[#1B1510] text-[#DEB887] border border-[#261E17]">
                            {d}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Prominent Inline HITL Decision Card */}
                    {isWaiting && (
                      <div className="mt-3 p-3 rounded-xl bg-[#E5A044]/15 border border-[#E5A044]/50 flex flex-col gap-2.5 shadow-lg">
                        <div className="flex items-center gap-2 text-xs text-[#FAD596]">
                          <ShieldAlert className="w-4 h-4 text-[#E5A044] shrink-0 animate-pulse" />
                          <div>
                            <span className="font-bold text-white block">Human Approval Required</span>
                            <span className="text-[10px] text-[#DEB887]">Execution paused at consequential boundary. Review parameters and decide.</span>
                          </div>
                        </div>

                        {task.input_payload && (
                          <pre className="p-2 rounded-lg bg-[#0C0A08] text-[9.5px] font-mono text-[#D8CEBF] overflow-x-auto border border-[#2E241C]">
                            {JSON.stringify(task.input_payload, null, 2)}
                          </pre>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#E5A044]/30">
                          <button
                            onClick={(e) => handleRejectClick(e, task.id)}
                            disabled={actionLoadingId === task.id}
                            className="px-3 py-1.5 rounded-lg text-[10.5px] font-mono font-semibold bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/40 hover:bg-[#C85547]/35 disabled:opacity-50 transition-colors flex items-center gap-1"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Reject & Halt</span>
                          </button>
                          <button
                            onClick={(e) => handleApproveClick(e, task.id)}
                            disabled={actionLoadingId === task.id}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[10.5px] font-mono font-bold bg-white text-[#0C0A08] shadow-[0_2px_12px_rgba(255,255,255,0.2)] hover:bg-[#DEB887] hover:text-[#0C0A08] disabled:opacity-50 transition-all transform active:scale-95"
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Approve & Resume</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )
        ) : (
          /* Technical Cryptographic Audit Log View */
          <div className="p-3.5 space-y-2.5 font-mono">
            {auditLogs.length === 0 ? (
              <div className="text-center p-8 text-[#7A6C5D] text-xs">No audit events logged in Supabase yet.</div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-[#14100C] border border-[#241C15] text-xs space-y-1.5 hover:border-[#3D3025] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#DEB887] text-[10.5px] tracking-wide flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DEB887]"></span>
                      {log.event_type}
                    </span>
                    <span className="text-[9.5px] text-[#7A6C5D]">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[9.5px] text-[#8E8071]">
                    <span>Actor: <strong className="text-white">{log.actor}</strong></span>
                    {log.task_id && <span>· Task: <strong className="text-[#DEB887]">{log.task_id}</strong></span>}
                  </div>
                  {log.details && Object.keys(log.details).length > 0 && (
                    <pre className="p-2 rounded bg-[#0C0A08] text-[9.5px] text-[#C2B5A5] overflow-x-auto max-h-24 border border-[#1E1712]">
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Status Bar */}
      <div className="p-3 border-t border-[#241C15] bg-[#14100C] text-[10px] font-mono text-[#8E8071] flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C28E52] animate-pulse"></span>
          <span>SSE LIVE STREAM</span>
        </span>
        <span className="text-[#FAF7F2] font-semibold">PostgreSQL Audit Trail</span>
      </div>
    </div>
  );
};
