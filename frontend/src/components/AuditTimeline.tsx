import React from 'react';
import { AuditLog } from '../types';
import { CheckCircle2, ShieldAlert, AlertTriangle, UserCheck, Play, Pause, Bot, FileCode2 } from 'lucide-react';

interface AuditTimelineProps {
  logs: AuditLog[];
}

export const AuditTimeline: React.FC<AuditTimelineProps> = ({ logs }) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'PLAN_CREATED':
        return <FileCode2 className="w-4 h-4 text-[#DEB887]" />;
      case 'TASK_STARTED':
        return <Play className="w-4 h-4 text-[#C28E52]" />;
      case 'TASK_COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-[#8CD19D]" />;
      case 'APPROVAL_REQUESTED':
        return <ShieldAlert className="w-4 h-4 text-[#E5A044]" />;
      case 'APPROVAL_GRANTED':
        return <UserCheck className="w-4 h-4 text-[#8CD19D]" />;
      case 'APPROVAL_REJECTED':
      case 'TASK_FAILED':
        return <AlertTriangle className="w-4 h-4 text-[#F29B91]" />;
      case 'WORKFLOW_PAUSED':
        return <Pause className="w-4 h-4 text-[#E5A044]" />;
      case 'WORKFLOW_RESUMED':
        return <Play className="w-4 h-4 text-[#C28E52]" />;
      default:
        return <Bot className="w-4 h-4 text-[#A89B8C]" />;
    }
  };

  const getActorBadge = (actor: string) => {
    if (actor === 'human') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#3F8A58]/20 text-[#8CD19D] border border-[#3F8A58]/30">Human</span>;
    }
    if (actor === 'planner') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#C28E52]/20 text-[#DEB887] border border-[#C28E52]/30">AI Planner</span>;
    }
    if (actor.startsWith('tool:')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#E6C294]/15 text-[#E6C294] border border-[#E6C294]/30">{actor}</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#2A241E] text-[#D8CEBF] border border-[#3D342B]">{actor}</span>;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 text-[#FBF8F3]">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-[#FBF8F3]">Immutable Audit Timeline</h3>
        <p className="text-xs text-[#A89B8C] mt-1">
          Cryptographically auditable record of every AI plan, state transition, automated tool run, and human decision.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-[#332C25] rounded-xl text-[#A89B8C] text-sm">
          No audit events recorded yet for this workflow.
        </div>
      ) : (
        <div className="relative border-l border-[#2E2721] pl-6 ml-4 space-y-6">
          {logs.map((log) => (
            <div key={log.id} className="relative group">
              {/* Dot Icon */}
              <div className="absolute -left-[35px] top-1 w-7 h-7 rounded-full bg-[#1A1713] border border-[#3D342B] flex items-center justify-center shadow">
                {getEventIcon(log.event_type)}
              </div>

              {/* Event Card */}
              <div className="p-4 rounded-xl bg-[#1A1713]/80 border border-[#2E2721] hover:border-[#42382F] transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#DEB887]">
                      {log.event_type}
                    </span>
                    {getActorBadge(log.actor)}
                    {log.task_id && (
                      <span className="font-mono text-[11px] text-[#A89B8C]">
                        [{log.task_id}]
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-[#A89B8C]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>

                {log.details && Object.keys(log.details).length > 0 && (
                  <pre className="mt-2.5 p-2.5 rounded-lg bg-[#0D0C0A] font-mono text-[11px] text-[#D8CEBF] overflow-x-auto max-h-36 border border-[#26201B]">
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
