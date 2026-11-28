import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Ban, Edit3, ShieldAlert, CornerDownRight } from 'lucide-react';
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
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#120E0B] border-l border-[#241C15] z-50 flex flex-col shadow-2xl overflow-hidden font-sans"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#241C15] bg-[#16120E]">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#DEB887]">
              Task Inspector · {task.id}
            </span>
            <h3 className="text-base font-bold text-white mt-0.5">{task.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8E8071] hover:text-white hover:bg-[#201A14] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Status & HITL Alert */}
          {task.status === 'waiting_approval' && (
            <div className="p-4 rounded-xl bg-[#E5A044]/15 border border-[#E5A044]/50 text-[#FAD596] shadow-lg">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#E5A044] shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Human Governance Gate</h4>
                  <p className="text-[11px] text-[#FAD596] mt-1 leading-relaxed font-sans">
                    This consequential action requires explicit operator sign-off before proceeding down the DAG. You may approve, adjust payload parameters below, or reject.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-[10.5px] font-mono font-bold text-[#8E8071] uppercase tracking-wider">Task Intent</label>
            <p className="text-xs text-[#FAF7F2] mt-1 leading-relaxed">{task.description || 'No description provided.'}</p>
          </div>

          {/* Meta Information Grid */}
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-3 rounded-lg bg-[#18130F] border border-[#241C15]">
              <span className="text-[#8E8071] text-[10px] block mb-1">REGISTERED TOOL</span>
              <span className="text-[#DEB887] font-bold">{task.tool_name}</span>
            </div>
            <div className="p-3 rounded-lg bg-[#18130F] border border-[#241C15]">
              <span className="text-[#8E8071] text-[10px] block mb-1">TASK STATUS</span>
              <span className="font-bold uppercase text-white tracking-wide">{task.status.replace('_', ' ')}</span>
            </div>
          </div>

          {/* Upstream Dependencies */}
          <div>
            <label className="text-[10.5px] font-mono font-bold text-[#8E8071] uppercase tracking-wider">
              Prerequisite Dependencies ({task.depends_on.length})
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {task.depends_on.length === 0 ? (
                <span className="text-xs text-[#8E8071] italic font-mono">None (Independent Root Task)</span>
              ) : (
                task.depends_on.map((dep) => (
                  <span
                    key={dep}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-[#18130F] text-[#DEB887] border border-[#241C15]"
                  >
                    <CornerDownRight className="w-3 h-3 text-[#8E8071]" />
                    {dep}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Execution Output or Error */}
          {task.summary && (
            <div>
              <label className="text-[10.5px] font-mono font-bold text-[#8CD19D] uppercase tracking-wider">
                Execution Output Summary
              </label>
              <div className="mt-1.5 p-3 rounded-lg bg-[#3F8A58]/15 border border-[#3F8A58]/35 text-xs font-mono text-[#8CD19D] leading-relaxed">
                ✓ {task.summary}
              </div>
            </div>
          )}

          {task.error_message && (
            <div>
              <label className="text-[10.5px] font-mono font-bold text-[#F29B91] uppercase tracking-wider">
                Error Diagnostic
              </label>
              <div className="mt-1.5 p-3 rounded-lg bg-[#C85547]/15 border border-[#C85547]/35 text-xs text-[#F29B91] font-mono leading-relaxed">
                {task.error_message}
              </div>
            </div>
          )}

          {/* Tool Input Payload */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10.5px] font-mono font-bold text-[#8E8071] uppercase tracking-wider">
                Input Payload (JSON)
              </label>
              {task.status === 'waiting_approval' && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#DEB887] hover:underline"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Parameters
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={payloadText}
                  onChange={(e) => setPayloadText(e.target.value)}
                  rows={8}
                  className="w-full p-3 rounded-xl bg-[#0C0A08] border border-[#DEB887] text-xs font-mono text-[#FAF7F2] focus:ring-1 focus:ring-[#DEB887] outline-none"
                />
                {jsonError && (
                  <p className="text-xs text-[#F29B91] font-mono">{jsonError}</p>
                )}
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-xs font-mono text-[#8E8071] hover:text-white"
                >
                  Cancel Edit
                </button>
              </div>
            ) : (
              <pre className="p-3 rounded-xl bg-[#0C0A08] border border-[#241C15] text-xs font-mono text-[#FAF7F2] overflow-x-auto max-h-48">
                {JSON.stringify(task.input_payload || {}, null, 2)}
              </pre>
            )}
          </div>
        </div>

        {/* Footer Actions (HITL Approval Buttons) */}
        {task.status === 'waiting_approval' && (
          <div className="p-4 border-t border-[#241C15] bg-[#16120E] flex items-center justify-end gap-3 font-mono">
            <button
              onClick={handleReject}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#C85547]/20 text-[#F29B91] border border-[#C85547]/40 hover:bg-[#C85547]/30 disabled:opacity-50 transition-colors"
            >
              <Ban className="w-4 h-4" />
              <span>Reject Task</span>
            </button>
            <button
              onClick={handleApprove}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-white text-[#0D0C0A] hover:bg-[#DEB887] hover:text-[#0D0C0A] shadow-lg disabled:opacity-50 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Approve & Continue</span>
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
