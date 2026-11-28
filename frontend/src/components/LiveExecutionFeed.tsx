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
  Sliders
} from 'lucide-react';
import { Task, AuditLog } from '../types';
import { SettingsBox } from './SettingsBox';

interface LiveExecutionFeedProps {
  tasks: Task[];
  auditLogs: AuditLog[];
  selectedTask: Task | null;
  onSelectTask: (task: Task) => void;
  onApprove: (taskId: string, editedPayload?: Record<string, any>) => Promise<void>;
  onReject: (taskId: string) => Promise<void>;
  workflowStatus: string;
  onSelectPreset?: (objective: string) => void;
  initialTab?: 'story' | 'audit' | 'settings';
}

export const LiveExecutionFeed: React.FC<LiveExecutionFeedProps> = ({
  tasks,
  auditLogs,
  selectedTask,
  onSelectTask,
  onApprove,
  onReject,
  workflowStatus,
  onSelectPreset,
  initialTab = 'story',
}) => {
  const [viewMode, setViewMode] = useState<'story' | 'audit' | 'settings'>(initialTab);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Auto-switch to story if a workflow starts running
  useEffect(() => {
    if (tasks.length > 0 && viewMode === 'settings') {
      // keep settings if user chose it, or allow easy switching
    }
  }, [tasks.length]);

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
    <div className="h-full flex flex-col bg-[#120D1D] border-l border-[#2B1E42] text-[#FDF8F0] select-text overflow-hidden">
      {/* Panel Header */}
      <div className="p-3.5 border-b border-[#2B1E42] bg-[#171026]/90 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#F5B35C]/15 border border-[#F5B35C]/35 text-[#F5B35C]">
              {viewMode === 'settings' ? (
                <Sliders className="w-4 h-4 text-[#F5B35C]" />
              ) : (
                <Activity className="w-4 h-4 animate-pulse" />
              )}
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide">
                {viewMode === 'settings'
                  ? 'Platform Settings & Presets'
                  : viewMode === 'audit'
                  ? 'Audit Event Log'
                  : 'Live Execution Stream'}
              </h3>
              <p className="text-[10px] text-[#A394B8]">
                {viewMode === 'settings'
                  ? 'Configure models, governance & load templates'
                  : 'Real-time step narrative & progress'}
              </p>
            </div>
          </div>

          {/* View Mode Toggle: Live Story | Audit | Settings */}
          <div className="flex items-center bg-[#1D142E] p-0.5 rounded-xl border border-[#362752] text-[11px] font-medium">
            <button
              onClick={() => setViewMode('story')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                viewMode === 'story'
                  ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                  : 'text-[#A394B8] hover:text-white'
              }`}
            >
              Story
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={`px-2 py-1 rounded-lg transition-all ${
                viewMode === 'audit'
                  ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                  : 'text-[#A394B8] hover:text-white'
              }`}
            >
              Audit ({auditLogs.length})
            </button>
            <button
              onClick={() => setViewMode('settings')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                viewMode === 'settings'
                  ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                  : 'text-[#A394B8] hover:text-white'
              }`}
            >
              <span>⚙️ Settings</span>
            </button>
          </div>
        </div>

        {/* Live Counters (shown when not in settings) */}
        {viewMode !== 'settings' && (
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-1.5 rounded-xl bg-[#4EAA77]/15 border border-[#4EAA77]/35 shadow-sm">
              <span className="text-[#8CE3B1] font-bold block">{completedCount} / {tasks.length}</span>
              <span className="text-[9px] text-[#8CE3B1]/80 font-medium uppercase tracking-wider">Completed</span>
            </div>
            <div className="p-1.5 rounded-xl bg-[#F5B35C]/15 border border-[#F5B35C]/35 shadow-sm">
              <span className="text-[#F5B35C] font-bold block">{runningCount}</span>
              <span className="text-[9px] text-[#F5B35C]/80 font-medium uppercase tracking-wider">In Flight</span>
            </div>
            <div className={`p-1.5 rounded-xl border shadow-sm transition-all ${
              waitingApprovalCount > 0
                ? 'bg-[#E87459]/20 border-[#E87459]/50 animate-pulse text-[#FFC4B3]'
                : 'bg-[#1D142E] border-[#362752] text-[#A394B8]'
            }`}>
              <span className="font-bold block">{waitingApprovalCount}</span>
              <span className="text-[9px] font-medium uppercase tracking-wider">Sign-Offs</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Stream Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth">
        {viewMode === 'settings' ? (
          <SettingsBox
            onSelectPreset={(presetObjective) => {
              if (onSelectPreset) {
                onSelectPreset(presetObjective);
                setViewMode('story');
              }
            }}
          />
        ) : viewMode === 'story' ? (
          tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#A394B8]">
              <Terminal className="w-8 h-8 text-[#4B3673] mb-2" />
              <p className="text-xs">No active workflow tasks.</p>
              <button
                onClick={() => setViewMode('settings')}
                className="mt-3 px-3 py-1.5 rounded-lg text-xs bg-[#1D142E] hover:bg-[#251A3B] border border-[#362752] text-[#F5B35C] transition-colors"
              >
                Browse Presets & Settings →
              </button>
            </div>
          ) : (
            <div className="p-4 space-y-3.5">
              {tasks.map((task, index) => {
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
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer shadow-md ${
                      isSelected
                        ? 'border-[#F5B35C] bg-[#221838] ring-1 ring-[#F5B35C]/50 shadow-[0_0_15px_rgba(245,179,92,0.2)]'
                        : isWaiting
                        ? 'border-[#E87459]/80 bg-[#E87459]/15 hover:border-[#E87459]'
                        : isDone
                        ? 'border-[#2B1E42] bg-[#171026]/80 hover:border-[#4B3673]'
                        : isRunning
                        ? 'border-[#F5B35C]/60 bg-[#F5B35C]/15'
                        : 'border-[#221838] bg-[#140E22]/70 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* Step Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#251A3B] text-[#F5B35C] font-bold shrink-0">
                          #{index + 1}
                        </span>
                        <h4 className="text-xs font-semibold text-white truncate">
                          {task.title}
                        </h4>
                      </div>

                      {/* Status Badge */}
                      <div className="shrink-0">
                        {isDone && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#4EAA77]/20 text-[#8CE3B1] border border-[#4EAA77]/40">
                            <CheckCircle2 className="w-3 h-3" /> Done
                          </span>
                        )}
                        {isRunning && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5B35C]/20 text-[#F5B35C] border border-[#F5B35C]/40 animate-pulse">
                            <RefreshCw className="w-3 h-3 animate-spin" /> {task.progress}%
                          </span>
                        )}
                        {isWaiting && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E87459]/25 text-[#FFC4B3] border border-[#E87459]/50 animate-pulse">
                            <ShieldAlert className="w-3 h-3 text-[#E87459]" /> Sign-off
                          </span>
                        )}
                        {task.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#1F1733] text-[#A394B8]">
                            <Clock className="w-3 h-3" /> Queued
                          </span>
                        )}
                        {isFailed && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#D8585C]/25 text-[#FFB3B6] border border-[#D8585C]/40">
                            <AlertTriangle className="w-3 h-3" /> Failed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Narrative Body / Output */}
                    <div className="mt-2 text-[11px] leading-relaxed">
                      {task.summary ? (
                        <p className="text-[#8CE3B1] font-medium bg-[#4EAA77]/10 p-2 rounded-xl border border-[#4EAA77]/25">
                          ✓ {task.summary}
                        </p>
                      ) : task.error_message ? (
                        <p className="text-[#FFB3B6] bg-[#D8585C]/15 p-2 rounded-xl border border-[#D8585C]/30 font-mono">
                          ⚠ {task.error_message}
                        </p>
                      ) : (
                        <p className="text-[#A394B8] font-normal">
                          {task.description || 'Waiting for upstream prerequisites to complete.'}
                        </p>
                      )}
                    </div>

                    {/* Upstream Dependencies */}
                    {task.depends_on.length > 0 && (
                      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#A394B8] font-mono">
                        <span>Prereqs:</span>
                        {task.depends_on.map((d) => (
                          <span key={d} className="px-1.5 py-0.5 rounded bg-[#251A3B] text-[#F5B35C]">
                            {d}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Inline HITL Approval Box */}
                    {isWaiting && (
                      <div className="mt-3 p-3 rounded-xl bg-[#E87459]/20 border border-[#E87459]/50 flex items-center justify-between gap-2 shadow-lg">
                        <div className="text-[11px] text-[#FFC4B3]">
                          <span className="font-bold block text-white">Human Approval Required</span>
                          Consequential action paused. Sign off to proceed.
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={(e) => handleRejectClick(e, task.id)}
                            disabled={actionLoadingId === task.id}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#D8585C]/20 text-[#FFB3B6] border border-[#D8585C]/40 hover:bg-[#D8585C]/30 disabled:opacity-50 transition-colors"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleApproveClick(e, task.id)}
                            disabled={actionLoadingId === task.id}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-[11px] font-bold bg-white text-[#0E0917] shadow-md hover:bg-[#F5B35C] hover:text-[#0E0917] disabled:opacity-50 transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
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
          /* Technical Audit Log View */
          <div className="p-4 space-y-3">
            {auditLogs.length === 0 ? (
              <div className="text-center p-6 text-[#A394B8] text-xs">No audit events logged yet.</div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#171026] border border-[#2B1E42] text-xs font-mono space-y-1.5 hover:border-[#4B3673] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#F5B35C] text-[11px]">{log.event_type}</span>
                    <span className="text-[10px] text-[#A394B8]">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-[#A394B8]">Actor:</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#251A3B] text-white font-semibold">
                      {log.actor}
                    </span>
                    {log.task_id && (
                      <span className="text-[#A394B8]">Task: {log.task_id}</span>
                    )}
                  </div>
                  {log.details && Object.keys(log.details).length > 0 && (
                    <pre className="p-2 rounded-lg bg-[#0E0917] text-[10px] text-[#D0C4E0] overflow-x-auto max-h-28 border border-[#2B1E42]">
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-[#2B1E42] bg-[#150F22] text-[11px] text-[#A394B8] flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5 font-mono">
          <span className="w-2 h-2 rounded-full bg-[#F5B35C] inline-block shadow-sm"></span>
          SSE Live Stream Active
        </span>
        <button
          onClick={() => setViewMode('settings')}
          className="font-mono text-[#D0C4E0] hover:text-[#F5B35C] transition-colors"
        >
          ⚙️ Settings
        </button>
      </div>
    </div>
  );
};
