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
        className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#181410] border-l border-[#382E24] z-50 flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#2A231C] bg-[#1E1914]">
          <div>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#DEB887]">
              Task Details · {task.id}
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">{task.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#A89B8C] hover:text-white hover:bg-[#251E18] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Status & HITL Alert */}
          {task.status === 'waiting_approval' && (
            <div className="p-4 rounded-xl bg-[#E5A044]/20 border border-[#E5A044]/50 text-[#FAD596] shadow-lg">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#E5A044] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-white">Human Approval Required</h4>
                  <p className="text-xs text-[#FAD596]/90 mt-1 leading-relaxed">
                    This step has financial or organizational consequence. Execution is safely paused until you sign off, modify parameters, or decline.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-[#A89B8C] uppercase tracking-wider">Description</label>
            <p className="text-sm text-[#D8CEBF] mt-1">{task.description || 'No description provided.'}</p>
          </div>

          {/* Meta Information Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#1E1914] border border-[#2A231C]">
              <span className="text-[#A89B8C] block mb-1">Tool Executor</span>
              <span className="font-mono text-[#DEB887] font-semibold">{task.tool_name}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#1E1914] border border-[#2A231C]">
              <span className="text-[#A89B8C] block mb-1">Current State</span>
              <span className="font-semibold capitalize text-white">{task.status.replace('_', ' ')}</span>
            </div>
          </div>

          {/* Upstream Dependencies */}
          <div>
            <label className="text-xs font-semibold text-[#A89B8C] uppercase tracking-wider">
              Prerequisite Tasks ({task.depends_on.length})
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {task.depends_on.length === 0 ? (
                <span className="text-xs text-[#A89B8C] italic">None (Independent root task)</span>
              ) : (
                task.depends_on.map((dep) => (
                  <span
                    key={dep}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-[#251E18] text-[#DEB887] border border-[#382E24]"
                  >
                    <CornerDownRight className="w-3 h-3 text-[#A89B8C]" />
                    {dep}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Execution Output or Error */}
          {task.summary && (
            <div>
              <label className="text-xs font-semibold text-[#8CD19D] uppercase tracking-wider">
                Execution Output Summary
              </label>
              <div className="mt-1.5 p-3 rounded-xl bg-[#3F8A58]/15 border border-[#3F8A58]/35 text-xs text-[#8CD19D] leading-relaxed">
                ✓ {task.summary}
              </div>
            </div>
          )}

          {task.error_message && (
            <div>
              <label className="text-xs font-semibold text-[#F29B91] uppercase tracking-wider">
                Error Message
              </label>
              <div className="mt-1.5 p-3 rounded-xl bg-[#C85547]/15 border border-[#C85547]/35 text-xs text-[#F29B91] font-mono leading-relaxed">
                {task.error_message}
              </div>
            </div>
          )}

          {/* Tool Input Payload */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#A89B8C] uppercase tracking-wider">
                Task Input Payload (JSON)
              </label>
              {task.status === 'waiting_approval' && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1 text-xs text-[#DEB887] hover:underline"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit parameters
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={payloadText}
                  onChange={(e) => setPayloadText(e.target.value)}
                  rows={8}
                  className="w-full p-3 rounded-xl bg-[#0D0C0A] border border-[#DEB887]/60 text-xs font-mono text-[#FAF7F2] focus:ring-1 focus:ring-[#DEB887] outline-none"
                />
                {jsonError && (
                  <p className="text-xs text-[#F29B91]">{jsonError}</p>
                )}
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-xs text-[#A89B8C] hover:text-white"
                >
                  Cancel Edit
                </button>
              </div>
            ) : (
              <pre className="p-3 rounded-xl bg-[#0D0C0A] border border-[#2A231C] text-xs font-mono text-[#D8CEBF] overflow-x-auto max-h-48">
                {JSON.stringify(task.input_payload || {}, null, 2)}
              </pre>
            )}
          </div>
        </div>

        {/* Footer Actions (HITL Approval Buttons) */}
        {task.status === 'waiting_approval' && (
          <div className="p-4 border-t border-[#2A231C] bg-[#1E1914] flex items-center justify-end gap-3">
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
