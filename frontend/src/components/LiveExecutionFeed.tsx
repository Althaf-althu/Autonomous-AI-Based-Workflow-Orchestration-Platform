import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  AlertTriangle,
  Play,
  Terminal,
  ChevronRight,
  Check,
  Ban,
  FileCode2,
  SlidersHorizontal,
  Bot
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
    <div className="h-full flex flex-col bg-[#0D1424] border-l border-slate-800/90 text-slate-100 select-text overflow-hidden">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-800 bg-[#0F172A]/80 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 leading-tight">Live Execution Stream</h3>
              <p className="text-[11px] text-slate-400 font-mono">Real-time narrative & step progress</p>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-[11px] font-medium">
            <button
              onClick={() => setViewMode('story')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'story'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Live Story
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'audit'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Audit Log ({auditLogs.length})
            </button>
          </div>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-emerald-400 font-bold block">{completedCount} / {tasks.length}</span>
            <span className="text-[10px] text-emerald-300/80 font-medium uppercase">Completed</span>
          </div>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <span className="text-indigo-400 font-bold block">{runningCount}</span>
            <span className="text-[10px] text-indigo-300/80 font-medium uppercase">In Flight</span>
          </div>
          <div className={`p-1.5 rounded-lg border ${
            waitingApprovalCount > 0
              ? 'bg-amber-500/15 border-amber-500/40 animate-pulse text-amber-300'
              : 'bg-slate-900 border-slate-800 text-slate-400'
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
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <Terminal className="w-8 h-8 text-slate-600 mb-2" />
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
                      ? 'border-indigo-500 bg-slate-900/90 ring-1 ring-indigo-500/40 shadow-lg'
                      : isWaiting
                      ? 'border-amber-500/50 bg-amber-500/5 hover:border-amber-500/70 shadow-amber-500/5'
                      : isDone
                      ? 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700'
                      : isRunning
                      ? 'border-indigo-500/40 bg-indigo-500/5'
                      : 'border-slate-800/50 bg-slate-950/40 opacity-75 hover:opacity-100'
                  }`}
                >
                  {/* Step Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-semibold shrink-0">
                        #{index + 1}
                      </span>
                      <h4 className="text-xs font-semibold text-slate-100 truncate">
                        {task.title}
                      </h4>
                    </div>

                    {/* Status Badge */}
                    <div className="shrink-0">
                      {isDone && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Done
                        </span>
                      )}
                      {isRunning && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
                          <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
                        </span>
                      )}
                      {isWaiting && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                          <ShieldAlert className="w-3 h-3 text-amber-400" /> Action Needed
                        </span>
                      )}
                      {task.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400">
                          <Clock className="w-3 h-3" /> Queued
                        </span>
                      )}
                      {isFailed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <AlertTriangle className="w-3 h-3" /> Failed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Narrative Body / Output */}
                  <div className="mt-2 text-[11px] leading-relaxed">
                    {task.summary ? (
                      <p className="text-emerald-300/90 font-medium bg-emerald-950/20 p-2 rounded-lg border border-emerald-500/20">
                        ✓ {task.summary}
                      </p>
                    ) : task.error_message ? (
                      <p className="text-rose-300 bg-rose-950/20 p-2 rounded-lg border border-rose-500/20 font-mono">
                        ⚠ {task.error_message}
                      </p>
                    ) : (
                      <p className="text-slate-400 font-normal">
                        {task.description || 'Waiting for upstream prerequisites to complete.'}
                      </p>
                    )}
                  </div>

                  {/* Upstream Dependencies Pill */}
                  {task.depends_on.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                      <span className="text-slate-400">Prereqs:</span>
                      {task.depends_on.map((d) => (
                        <span key={d} className="px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300">
                          {d}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Inline HITL Approval Box */}
                  {isWaiting && (
                    <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-amber-200">
                        <span className="font-semibold block text-amber-300">Human Approval Required</span>
                        Consequential action paused. Sign off to proceed.
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={(e) => handleRejectClick(e, task.id)}
                          disabled={actionLoadingId === task.id}
                          className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 disabled:opacity-50 transition-colors"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleApproveClick(e, task.id)}
                          disabled={actionLoadingId === task.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30 disabled:opacity-50 transition-all"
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
            <div className="text-center p-6 text-slate-500 text-xs">No audit events logged yet.</div>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs font-mono space-y-1.5 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-indigo-400 text-[11px]">{log.event_type}</span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-slate-400">Actor:</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                    {log.actor}
                  </span>
                  {log.task_id && (
                    <span className="text-slate-400">Task: {log.task_id}</span>
                  )}
                </div>
                {log.details && Object.keys(log.details).length > 0 && (
                  <pre className="p-2 rounded bg-slate-950 text-[10px] text-slate-300 overflow-x-auto max-h-28">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                )}
              </div>
            ))
          )
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 bg-[#0B101D] text-[11px] text-slate-400 flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
          SSE Live Stream Active
        </span>
        <span className="font-mono text-slate-400">Click node or card to inspect</span>
      </div>
    </div>
  );
};
