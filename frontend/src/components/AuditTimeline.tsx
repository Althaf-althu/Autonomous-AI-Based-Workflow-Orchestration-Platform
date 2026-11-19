import React from 'react';
import { AuditLog } from '../types';
import { CheckCircle2, ShieldAlert, AlertTriangle, UserCheck, Play, Pause, Bot, Wrench, FileCode2 } from 'lucide-react';

interface AuditTimelineProps {
  logs: AuditLog[];
}

export const AuditTimeline: React.FC<AuditTimelineProps> = ({ logs }) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'PLAN_CREATED':
        return <FileCode2 className="w-4 h-4 text-indigo-400" />;
      case 'TASK_STARTED':
        return <Play className="w-4 h-4 text-sky-400" />;
      case 'TASK_COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'APPROVAL_REQUESTED':
        return <ShieldAlert className="w-4 h-4 text-amber-400" />;
      case 'APPROVAL_GRANTED':
        return <UserCheck className="w-4 h-4 text-emerald-400" />;
      case 'APPROVAL_REJECTED':
      case 'TASK_FAILED':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'WORKFLOW_PAUSED':
        return <Pause className="w-4 h-4 text-amber-400" />;
      case 'WORKFLOW_RESUMED':
        return <Play className="w-4 h-4 text-emerald-400" />;
      default:
        return <Bot className="w-4 h-4 text-slate-400" />;
    }
  };

  const getActorBadge = (actor: string) => {
    if (actor === 'human') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Human</span>;
    }
    if (actor === 'planner') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">AI Planner</span>;
    }
    if (actor.startsWith('tool:')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20">{actor}</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700">{actor}</span>;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-100">Immutable Audit Timeline</h3>
        <p className="text-xs text-slate-400 mt-1">
          Cryptographically auditable record of every AI plan, state transition, automated tool run, and human decision.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
          No audit events recorded yet for this workflow.
        </div>
      ) : (
        <div className="relative border-l border-slate-800 pl-6 ml-4 space-y-6">
          {logs.map((log) => (
            <div key={log.id} className="relative group">
              {/* Dot Icon */}
              <div className="absolute -left-[35px] top-1 w-7 h-7 rounded-full bg-[#111827] border border-slate-700 flex items-center justify-center shadow">
                {getEventIcon(log.event_type)}
              </div>

              {/* Event Card */}
              <div className="p-4 rounded-xl bg-[#111827]/70 border border-slate-800/80 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-200">
                      {log.event_type}
                    </span>
                    {getActorBadge(log.actor)}
                    {log.task_id && (
                      <span className="font-mono text-[11px] text-slate-400">
                        [{log.task_id}]
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>

                {log.details && Object.keys(log.details).length > 0 && (
                  <pre className="mt-2.5 p-2.5 rounded-lg bg-slate-950 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-36">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
