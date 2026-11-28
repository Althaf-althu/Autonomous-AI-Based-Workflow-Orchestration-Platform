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
  Ban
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
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [tasks, auditLogs]);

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
    <div className="h-full flex flex-col bg-[#141210] border-l border-[#2B251F] text-[#FBF8F3] select-text overflow-hidden">
      {/* Panel Header */}
      <div className="p-4 border-b border-[#2B251F] bg-[#181512]/90 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#C28E52]/15 border border-[#C28E52]/30 text-[#DEB887]">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#FBF8F3] leading-tight">Live Execution Stream</h3>
              <p className="text-[11px] text-[#A89B8C] font-mono">Real-time narrative & step progress</p>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#1E1B17] p-0.5 rounded-lg border border-[#332C25] text-[11px] font-medium">
            <button
              onClick={() => setViewMode('story')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'story'
                  ? 'bg-[#C28E52] text-[#0D0C0A] font-bold shadow-sm'
                  : 'text-[#A89B8C] hover:text-[#FBF8F3]'
              }`}
            >
              Live Story
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'audit'
                  ? 'bg-[#C28E52] text-[#0D0C0A] font-bold shadow-sm'
                  : 'text-[#A89B8C] hover:text-[#FBF8F3]'
              }`}
            >
              Audit Log ({auditLogs.length})
            </button>
          </div>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-1.5 rounded-lg bg-[#3F8A58]/15 border border-[#3F8A58]/30">
            <span className="text-[#8CD19D] font-bold block">{completedCount} / {tasks.length}</span>
            <span className="text-[10px] text-[#8CD19D]/80 font-medium uppercase">Completed</span>
          </div>
          <div className="p-1.5 rounded-lg bg-[#C28E52]/15 border border-[#C28E52]/30">
            <span className="text-[#DEB887] font-bold block">{runningCount}</span>
            <span className="text-[10px] text-[#DEB887]/80 font-medium uppercase">In Flight</span>
          </div>
          <div className={`p-1.5 rounded-lg border ${
            waitingApprovalCount > 0
              ? 'bg-[#E5A044]/20 border-[#E5A044]/50 animate-pulse text-[#FAD596]'
              : 'bg-[#1E1B17] border-[#332C25] text-[#A89B8C]'
          }`}>
            <span className="font-bold block">{waitingApprovalCount}</span>
            <span className="text-[10px] font-medium uppercase">Sign-Offs</span>
          </div>
        </div>
      </div>

      {/* Main Stream Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 scroll-smooth">
        {viewMode === 'story' ? (
          tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#A89B8C]">
              <Terminal className="w-8 h-8 text-[#5C4F42] mb-2" />
              <p className="text-xs">Waiting for plan creation...</p>
            </div>
          ) : (
            tasks.map((task, index) => {
              const isSelected = selectedTask?.id === task.id;
              const isWaiting = task.status === 'waiting_approval';
              const isRunning = task.status === 'running' || task.status === 'retrying';
              const isDone = task.status === 'completed';
              const isFailed = task.status === 'failed';

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onSelectTask(task)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#DEB887] bg-[#221D18] ring-1 ring-[#C28E52]/40 shadow-lg'
                      : isWaiting
                      ? 'border-[#E5A044]/60 bg-[#E5A044]/10 hover:border-[#E5A044]'
                      : isDone
                      ? 'border-[#2E2721] bg-[#1A1713]/70 hover:border-[#3D342B]'
                      : isRunning
                      ? 'border-[#C28E52]/50 bg-[#C28E52]/10'
                      : 'border-[#26201B] bg-[#141210]/60 opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Step Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#2A241E] text-[#D8CEBF] font-semibold shrink-0">
                        #{index + 1}
                      </span>
                      <h4 className="text-xs font-semibold text-[#FBF8F3] truncate">
                        {task.title}
                      </h4>
                    </div>

                    {/* Status Badge */}
                    <div className="shrink-0">
                      {isDone && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#3F8A58]/15 text-[#8CD19D] border border-[#3F8A58]/30">
                          <CheckCircle2 className="w-3 h-3" /> Done
                        </span>
                      )}
                      {isRunning && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#C28E52]/20 text-[#DEB887] border border-[#C28E52]/40 animate-pulse">
                          <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
                        </span>
                      )}
                      {isWaiting && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E5A044]/20 text-[#FAD596] border border-[#E5A044]/40 animate-pulse">
                          <ShieldAlert className="w-3 h-3 text-[#E5A044]" /> Action Needed
                        </span>
                      )}
                      {task.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#1F1B17] text-[#A89B8C]">
                          <Clock className="w-3 h-3" /> Queued
                        </span>
                      )}
                      {isFailed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/30">
                          <AlertTriangle className="w-3 h-3" /> Failed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Narrative Body / Output */}
                  <div className="mt-2 text-[11px] leading-relaxed">
                    {task.summary ? (
                      <p className="text-[#8CD19D] font-medium bg-[#3F8A58]/10 p-2 rounded-lg border border-[#3F8A58]/20">
                        ✓ {task.summary}
                      </p>
                    ) : task.error_message ? (
                      <p className="text-[#F29B91] bg-[#C85547]/10 p-2 rounded-lg border border-[#C85547]/20 font-mono">
                        ⚠ {task.error_message}
                      </p>
                    ) : (
                      <p className="text-[#A89B8C] font-normal">
                        {task.description || 'Waiting for upstream prerequisites to complete.'}
                      </p>
                    )}
                  </div>

                  {/* Upstream Dependencies Pill */}
                  {task.depends_on.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#A89B8C] font-mono">
                      <span>Prereqs:</span>
                      {task.depends_on.map((d) => (
                        <span key={d} className="px-1.5 py-0.5 rounded bg-[#241F1A] text-[#DEB887]">
                          {d}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Inline HITL Approval Box */}
                  {isWaiting && (
                    <div className="mt-3 p-3 rounded-lg bg-[#E5A044]/15 border border-[#E5A044]/40 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-[#FAD596]">
                        <span className="font-semibold block text-[#FFFFFF]">Human Approval Required</span>
                        Consequential action paused. Sign off to proceed.
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={(e) => handleRejectClick(e, task.id)}
                          disabled={actionLoadingId === task.id}
                          className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/40 hover:bg-[#C85547]/30 disabled:opacity-50 transition-colors"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleApproveClick(e, task.id)}
                          disabled={actionLoadingId === task.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-[11px] font-bold bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0D0C0A] shadow-md hover:brightness-105 disabled:opacity-50 transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )
        ) : (
          /* Technical Audit Log View */
          auditLogs.length === 0 ? (
            <div className="text-center p-6 text-[#A89B8C] text-xs">No audit events logged yet.</div>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-[#1C1814] border border-[#2E2721] text-xs font-mono space-y-1.5 hover:border-[#3D342B] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#DEB887] text-[11px]">{log.event_type}</span>
                  <span className="text-[10px] text-[#A89B8C]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-[#A89B8C]">Actor:</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#2A241E] text-[#FBF8F3] font-semibold">
                    {log.actor}
                  </span>
                  {log.task_id && (
                    <span className="text-[#A89B8C]">Task: {log.task_id}</span>
                  )}
                </div>
                {log.details && Object.keys(log.details).length > 0 && (
                  <pre className="p-2 rounded bg-[#0D0C0A] text-[10px] text-[#D8CEBF] overflow-x-auto max-h-28 border border-[#26201B]">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                )}
              </div>
            ))
          )
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-[#2B251F] bg-[#12100E] text-[11px] text-[#A89B8C] flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5 font-mono">
          <span className="w-2 h-2 rounded-full bg-[#C28E52] inline-block shadow-sm"></span>
          SSE Live Stream Active
        </span>
        <span className="font-mono text-[#D8CEBF]">Click node or card to inspect</span>
      </div>
    </div>
  );
};
