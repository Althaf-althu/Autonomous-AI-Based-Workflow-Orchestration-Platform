import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RefreshCw, GitBranch, History, ShieldAlert, Sparkles, Send, Columns, Maximize2, FileText } from 'lucide-react';

import { Workflow, Task } from './types';
import { createWorkflow, getWorkflow, controlWorkflow, approveTask, connectWorkflowSSE } from './api';
import { WorkflowGraph } from './components/WorkflowGraph';
import { NodeInspector } from './components/NodeInspector';
import { AuditTimeline } from './components/AuditTimeline';
import { LiveExecutionFeed } from './components/LiveExecutionFeed';

export const App: React.FC = () => {
  const [objective, setObjective] = useState('Onboard Maya as Backend Engineer starting Monday');
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [layoutMode, setLayoutMode] = useState<'split' | 'canvas-only' | 'feed-only'>('split');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // SSE real-time event subscription
  useEffect(() => {
    if (!workflow?.id) return;

    const cleanup = connectWorkflowSSE(workflow.id, (event, data) => {
      console.log('[SSE Event]', event, data);

      // Refresh latest workflow state on key events
      getWorkflow(workflow.id).then((freshWf) => {
        setWorkflow(freshWf);
        if (selectedTask) {
          const updatedSelected = freshWf.tasks.find((t) => t.id === selectedTask.id);
          if (updatedSelected) setSelectedTask(updatedSelected);
        }
      }).catch(console.error);
    });

    return () => {
      cleanup();
    };
  }, [workflow?.id, selectedTask?.id]);

  const handleCreateWorkflow = async (promptToUse?: string) => {
    const text = promptToUse || objective;
    if (!text.trim()) return;

    setLoading(true);
    try {
      const created = await createWorkflow(text);
      setWorkflow(created);
      setSelectedTask(null);
      setLayoutMode('split');
    } catch (err: any) {
      alert(`Error creating workflow: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Start / Stop execution
  const handleToggleExecution = async () => {
    if (!workflow) return;
    setActionLoading(true);
    try {
      const isRunning = workflow.status === 'running' || workflow.status === 'planning';
      const action = isRunning ? 'stop' : 'start';
      await controlWorkflow(workflow.id, action);
      
      const updated = await getWorkflow(workflow.id);
      setWorkflow(updated);
    } catch (err: any) {
      alert(`Action failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (taskId: string, editedPayload?: Record<string, any>) => {
    if (!workflow) return;
    await approveTask(workflow.id, taskId, 'approve', editedPayload);
    const updated = await getWorkflow(workflow.id);
    setWorkflow(updated);
  };

  const handleReject = async (taskId: string) => {
    if (!workflow) return;
    await approveTask(workflow.id, taskId, 'reject');
    const updated = await getWorkflow(workflow.id);
    setWorkflow(updated);
  };

  const isWorkflowActive = workflow?.status === 'running' || workflow?.status === 'planning';
  const isWorkflowPaused = workflow?.status === 'paused';
  const isWorkflowWaitingApproval = workflow?.status === 'waiting_approval';

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#090D16]">
      {/* Top Header & Objective Input */}
      <header className="border-b border-slate-800 bg-[#0F172A]/90 backdrop-blur-md px-6 py-3.5 z-30 shrink-0">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Autonomous Workflow Orchestrator
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  OpenRouter + Supabase Ready
                </span>
              </h1>
              <p className="text-xs text-slate-400">Agentic DAG Planning · Live n8n Graph · HITL Governance</p>
            </div>
          </div>

          {/* Start / Stop Toggle Button (Feature from user requirement) */}
          {workflow && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleExecution}
                disabled={actionLoading || workflow.status === 'completed'}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg ${
                  isWorkflowActive
                    ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 shadow-amber-500/10'
                    : isWorkflowPaused
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                {isWorkflowActive ? (
                  <>
                    <Pause className="w-4 h-4 fill-amber-300 text-amber-300" />
                    <span>Stop Workflow</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Resume Workflow</span>
                  </>
                )}
              </button>

              {/* Status Pill */}
              <div className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-xs font-mono font-medium flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isWorkflowActive
                      ? 'bg-indigo-400 animate-ping'
                      : isWorkflowWaitingApproval
                      ? 'bg-amber-400 animate-pulse'
                      : workflow.status === 'completed'
                      ? 'bg-emerald-400'
                      : 'bg-slate-400'
                  }`}
                />
                <span className="text-slate-300 capitalize">{workflow.status.replace('_', ' ')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Objective Prompt Bar */}
        <div className="mt-3 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
              placeholder="Enter high-level plain-English objective (e.g., 'Onboard Maya as Backend Engineer')..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-xs text-slate-100 placeholder-slate-500 transition-all"
            />
          </div>
          <button
            onClick={() => handleCreateWorkflow()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Plan & Orchestrate</span>
          </button>
        </div>

        {/* Quick Presets */}
        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
          <span className="text-[11px] font-medium text-slate-500">Preset Scenarios:</span>
          <button
            onClick={() => {
              const text = 'Onboard Maya as Backend Engineer starting Monday';
              setObjective(text);
              handleCreateWorkflow(text);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-slate-300 text-[11px] transition-colors"
          >
            🧑‍💻 Employee Onboarding (HITL Laptop Order + Slack Retry)
          </button>
          <button
            onClick={() => {
              const text = 'Provision production environment and deploy backend API';
              setObjective(text);
              handleCreateWorkflow(text);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-slate-300 text-[11px] transition-colors"
          >
            🚀 Cloud Infrastructure & Deployment
          </button>
        </div>
      </header>

      {/* Main Workspace Body: Split Screen Canvas + Live Text Feed */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Navigation / Layout Toolbar */}
        <div className="flex items-center justify-between px-6 py-2 border-b border-slate-800/80 bg-[#0B101D] z-20 shrink-0">
          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setLayoutMode('split')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                  layoutMode === 'split'
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split Screen (Graph + Live Text)</span>
              </button>
              <button
                onClick={() => setLayoutMode('canvas-only')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                  layoutMode === 'canvas-only'
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>DAG Canvas Only</span>
              </button>
              <button
                onClick={() => setLayoutMode('feed-only')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                  layoutMode === 'feed-only'
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Text Feed & Audit</span>
              </button>
            </div>

            {workflow && (
              <span className="hidden md:inline-flex items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                {workflow.tasks.length} Nodes · {workflow.audit_logs.length} Audit Events
              </span>
            )}
          </div>

          {/* Quick Notice if Sign-off Needed */}
          {isWorkflowWaitingApproval && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Paused: Human sign-off required on pending step</span>
            </div>
          )}
        </div>

        {/* View Contents */}
        <div className="flex-1 relative overflow-hidden">
          {!workflow ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-xl">
                <GitBranch className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-200">No Active Workflow</h3>
              <p className="text-xs text-slate-400 max-w-md mt-1.5 leading-relaxed">
                Click <strong>"Plan & Orchestrate"</strong> or select a preset scenario above to convert a plain-English objective into a live interactive Directed Acyclic Graph side-by-side with real-time narrative.
              </p>
            </div>
          ) : (
            <div className="w-full h-full flex flex-row overflow-hidden">
              {/* Left Side: Directed Acyclic Graph Canvas */}
              {(layoutMode === 'split' || layoutMode === 'canvas-only') && (
                <div className="flex-1 h-full relative overflow-hidden">
                  <WorkflowGraph
                    tasks={workflow.tasks}
                    selectedTask={selectedTask}
                    onSelectTask={(task) => setSelectedTask(task)}
                  />
                </div>
              )}

              {/* Right Side: Live Text Execution Stream & Narrative */}
              {(layoutMode === 'split' || layoutMode === 'feed-only') && (
                <div
                  className={`${
                    layoutMode === 'split' ? 'w-[400px] xl:w-[460px]' : 'flex-1 max-w-4xl mx-auto'
                  } h-full shrink-0 relative overflow-hidden`}
                >
                  <LiveExecutionFeed
                    tasks={workflow.tasks}
                    auditLogs={workflow.audit_logs}
                    selectedTask={selectedTask}
                    onSelectTask={(task) => setSelectedTask(task)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    workflowStatus={workflow.status}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Slide-Over Inspector Drawer */}
        <NodeInspector
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </main>
    </div>
  );
};
