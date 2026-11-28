import React, { useState, useEffect } from 'react';
import { Play, Pause, RefreshCw, GitBranch, ShieldAlert, Sparkles, Send, Columns, FileText } from 'lucide-react';

import { Workflow, Task } from './types';
import { createWorkflow, getWorkflow, controlWorkflow, approveTask, connectWorkflowSSE } from './api';
import { WorkflowGraph } from './components/WorkflowGraph';
import { NodeInspector } from './components/NodeInspector';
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
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0D0C0A] text-[#FBF8F3]">
      {/* Top Header & Objective Input (Centered, Spotted Deer Palette) */}
      <header className="border-b border-[#2B251F] bg-[#161411]/95 backdrop-blur-md px-6 py-4 z-30 shrink-0">
        {/* Centered Title & Brand */}
        <div className="relative flex flex-col items-center text-center justify-center mb-3">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-[#C28E52]/20 border border-[#C28E52]/35 text-[#DEB887]">
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-lg font-bold text-[#FBF8F3] tracking-wide">
              Autonomous Workflow Orchestrator
            </h1>
          </div>
          <p className="text-xs text-[#A89B8C]">
            Agentic DAG Planning · Live n8n Graph · HITL Governance
          </p>

          {/* Start / Stop Toggle Button & Status Pill in the top-right */}
          {workflow && (
            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2.5">
              <button
                onClick={handleToggleExecution}
                disabled={actionLoading || workflow.status === 'completed'}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                  isWorkflowActive
                    ? 'bg-[#E5A044]/20 border border-[#E5A044]/50 text-[#FAD596] hover:bg-[#E5A044]/30'
                    : isWorkflowPaused
                    ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0D0C0A] hover:brightness-105'
                    : 'bg-[#241F1A] text-[#D8CEBF] hover:bg-[#2F2923] border border-[#3D342B]'
                }`}
              >
                {isWorkflowActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-[#FAD596] text-[#FAD596]" />
                    <span>Stop Workflow</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Resume Workflow</span>
                  </>
                )}
              </button>

              <div className="px-2.5 py-1.5 rounded-xl border border-[#332C25] bg-[#1E1B17] text-xs font-mono font-medium flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isWorkflowActive
                      ? 'bg-[#DEB887] animate-ping'
                      : isWorkflowWaitingApproval
                      ? 'bg-[#E5A044] animate-pulse'
                      : workflow.status === 'completed'
                      ? 'bg-[#3F8A58]'
                      : 'bg-[#A89B8C]'
                  }`}
                />
                <span className="text-[#D8CEBF] capitalize">{workflow.status.replace('_', ' ')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Objective Prompt Bar */}
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
              placeholder="Enter high-level plain-English objective (e.g., 'Onboard Maya as Backend Engineer')..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#1C1814] border border-[#332C25] focus:border-[#C28E52] focus:ring-1 focus:ring-[#C28E52] text-xs text-[#FBF8F3] placeholder-[#7D7062] transition-all outline-none"
            />
          </div>
          <button
            onClick={() => handleCreateWorkflow()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0D0C0A] shadow-lg shadow-[#C28E52]/20 hover:brightness-105 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin text-[#0D0C0A]" /> : <Send className="w-4 h-4 text-[#0D0C0A]" />}
            <span>Plan & Orchestrate</span>
          </button>
        </div>

        {/* Quick Presets */}
        <div className="max-w-4xl mx-auto mt-2.5 flex items-center justify-center gap-2 text-xs text-[#A89B8C]">
          <span className="text-[11px] font-medium text-[#A89B8C]">Preset Scenarios:</span>
          <button
            onClick={() => {
              const text = 'Onboard Maya as Backend Engineer starting Monday';
              setObjective(text);
              handleCreateWorkflow(text);
            }}
            className="px-2.5 py-1 rounded-lg bg-[#221D18] hover:bg-[#2B251F] border border-[#332C25] text-[#D8CEBF] text-[11px] transition-colors"
          >
            🦌 Employee Onboarding (HITL Laptop Order + Slack Retry)
          </button>
          <button
            onClick={() => {
              const text = 'Provision production environment and deploy backend API';
              setObjective(text);
              handleCreateWorkflow(text);
            }}
            className="px-2.5 py-1 rounded-lg bg-[#221D18] hover:bg-[#2B251F] border border-[#332C25] text-[#D8CEBF] text-[11px] transition-colors"
          >
            🚀 Cloud Infrastructure & Deployment
          </button>
        </div>
      </header>

      {/* Main Workspace Body: Split Screen Canvas + Live Text Feed */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Navigation / Layout Toolbar */}
        <div className="flex items-center justify-between px-6 py-2 border-b border-[#2B251F] bg-[#12100E] z-20 shrink-0">
          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-[#1B1713] p-0.5 rounded-lg border border-[#332C25] text-xs">
              <button
                onClick={() => setLayoutMode('split')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                  layoutMode === 'split'
                    ? 'bg-[#C28E52] text-[#0D0C0A] font-bold shadow-sm'
                    : 'text-[#A89B8C] hover:text-[#FBF8F3]'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split Screen (Graph + Live Text)</span>
              </button>
              <button
                onClick={() => setLayoutMode('canvas-only')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                  layoutMode === 'canvas-only'
                    ? 'bg-[#C28E52] text-[#0D0C0A] font-bold shadow-sm'
                    : 'text-[#A89B8C] hover:text-[#FBF8F3]'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>DAG Canvas Only</span>
              </button>
              <button
                onClick={() => setLayoutMode('feed-only')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                  layoutMode === 'feed-only'
                    ? 'bg-[#C28E52] text-[#0D0C0A] font-bold shadow-sm'
                    : 'text-[#A89B8C] hover:text-[#FBF8F3]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Text Feed & Audit</span>
              </button>
            </div>

            {workflow && (
              <span className="hidden md:inline-flex items-center gap-2 text-xs text-[#A89B8C] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C28E52]"></span>
                {workflow.tasks.length} Nodes · {workflow.audit_logs.length} Audit Events
              </span>
            )}
          </div>

          {/* Quick Notice if Sign-off Needed */}
          {isWorkflowWaitingApproval && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#E5A044]/15 border border-[#E5A044]/40 text-[#FAD596] text-xs font-semibold animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5 text-[#E5A044]" />
              <span>Paused: Human sign-off required on pending step</span>
            </div>
          )}
        </div>

        {/* View Contents */}
        <div className="flex-1 relative overflow-hidden bg-[#0D0C0A]">
          {!workflow ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#C28E52]/10 border border-[#C28E52]/25 flex items-center justify-center text-[#DEB887] mb-4 shadow-xl">
                <GitBranch className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-[#FBF8F3]">No Active Workflow</h3>
              <p className="text-xs text-[#A89B8C] max-w-md mt-1.5 leading-relaxed">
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
