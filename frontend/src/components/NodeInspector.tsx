import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Ban, Edit3, ShieldAlert, Clock, ArrowRight, CornerDownRight } from 'lucide-react';
import { Task } from '../types';

interface NodeInspectorProps {
  task: Task | null;
  onClose: () => void;
  onApprove: (taskId: string, editedPayload?: Record<string, any>) => Promise<void>;
  onReject: (taskId: string) => Promise<void>;
}

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  task,
  onClose,
  onApprove,
  onReject,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [payloadText, setPayloadText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    if (task) {
      setPayloadText(JSON.stringify(task.input_payload || {}, null, 2));
      setIsEditing(false);
      setJsonError(null);
    }
  }, [task]);

  if (!task) return null;

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      let finalPayload: Record<string, any> | undefined = undefined;
      if (isEditing) {
        try {
          finalPayload = JSON.parse(payloadText);
        } catch (e: any) {
          setJsonError('Invalid JSON format: ' + e.message);
          setSubmitting(false);
          return;
        }
      }
      await onApprove(task.id, finalPayload);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    setSubmitting(true);
    try {
      await onReject(task.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#0F172A] border-l border-slate-800 z-50 flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-[#111C35]/60">
          <div>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-indigo-400">
              Task Details · {task.id}
            </span>
            <h3 className="text-lg font-bold text-slate-100 mt-0.5">{task.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Status & HITL Alert */}
          {task.status === 'waiting_approval' && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-amber-300">Human Approval Required</h4>
                  <p className="text-xs text-amber-200/80 mt-1 leading-relaxed">
                    This step has financial or organizational consequence. Execution is safely paused until you sign off, modify parameters, or decline.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</label>
            <p className="text-sm text-slate-300 mt-1">{task.description || 'No description provided.'}</p>
          </div>

          {/* Meta Information Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-400 block mb-1">Tool Executor</span>
              <span className="font-mono text-slate-200 font-medium">{task.tool_name}</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-400 block mb-1">Current State</span>
              <span className="font-semibold capitalize text-indigo-400">{task.status.replace('_', ' ')}</span>
            </div>
          </div>

          {/* Upstream Dependencies */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Prerequisite Tasks ({task.depends_on.length})
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {task.depends_on.length === 0 ? (
                <span className="text-xs text-slate-500 italic">None (Independent root task)</span>
              ) : (
                task.depends_on.map((dep) => (
                  <span
                    key={dep}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700"
                  >
                    <CornerDownRight className="w-3 h-3 text-slate-400" />
                    {dep}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Input Payload & Editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Input Payload</label>
              {task.status === 'waiting_approval' && (
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {isEditing ? 'Cancel Editing' : 'Edit Payload'}
                </button>
              )}
            </div>

            {isEditing ? (
              <div>
                <textarea
                  value={payloadText}
                  onChange={(e) => {
                    setPayloadText(e.target.value);
                    setJsonError(null);
                  }}
                  rows={6}
                  className="w-full p-3 font-mono text-xs bg-slate-950 border border-indigo-500/50 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                {jsonError && <p className="text-xs text-rose-400 mt-1">{jsonError}</p>}
              </div>
            ) : (
              <pre className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg font-mono text-xs text-slate-300 overflow-x-auto max-h-48">
                {JSON.stringify(task.input_payload || {}, null, 2)}
              </pre>
            )}
          </div>

          {/* Output Payload (if completed) */}
          {task.status === 'completed' && (
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Output Result</label>
              <pre className="mt-2 p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-lg font-mono text-xs text-emerald-200 overflow-x-auto max-h-52">
                {JSON.stringify(task.output_payload || {}, null, 2)}
              </pre>
            </div>
          )}

          {/* Errors / Retries (if any) */}
          {task.error_message && (
            <div className="p-3 bg-rose-950/30 border border-rose-500/40 rounded-lg">
              <label className="text-xs font-semibold text-rose-300 uppercase tracking-wider block mb-1">
                Execution Error (Retry {task.retry_count}/{task.max_retries})
              </label>
              <p className="font-mono text-xs text-rose-200">{task.error_message}</p>
            </div>
          )}
        </div>

        {/* Footer Actions (HITL sign-off buttons) */}
        {task.status === 'waiting_approval' && (
          <div className="p-4 border-t border-slate-800 bg-[#111C35]/80 flex items-center justify-end gap-3">
            <button
              onClick={handleReject}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 disabled:opacity-50 transition-colors"
            >
              <Ban className="w-3.5 h-3.5" />
              Reject & Cancel
            </button>
            <button
              onClick={handleApprove}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 disabled:opacity-50 transition-all"
            >
              <Check className="w-3.5 h-3.5" />
              {isEditing ? 'Save & Approve' : 'Sign Off & Approve'}
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
