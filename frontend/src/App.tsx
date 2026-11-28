import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RefreshCw,
  GitBranch,
  ShieldAlert,
  Columns,
  FileText,
  ArrowRight,
  Compass,
  Sliders,
  Menu,
  X
} from 'lucide-react';

import { Workflow, Task } from './types';
import { createWorkflow, getWorkflow, controlWorkflow, approveTask, connectWorkflowSSE } from './api';
import { WorkflowGraph } from './components/WorkflowGraph';
import { NodeInspector } from './components/NodeInspector';
import { LiveExecutionFeed } from './components/LiveExecutionFeed';
import { SettingsBox } from './components/SettingsBox';

export const App: React.FC = () => {
  const [objective, setObjective] = useState('Onboard Maya as Backend Engineer starting Monday');
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [layoutMode, setLayoutMode] = useState<'split' | 'canvas-only' | 'feed-only'>('split');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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
    <div className="min-h-screen w-full bg-[#0E0917] text-[#FDF8F0] flex flex-col overflow-x-hidden selection:bg-[#E87459] selection:text-white">
      {/* 1. Sticky Navigation Bar */}
      <nav className="sticky top-0 z-40 border-b border-[#251A3B]/90 bg-[#120D1D]/95 backdrop-blur-md px-4 sm:px-6 py-2.5 shrink-0 flex items-center justify-between gap-3">
        {/* Left: 3-line Menu Button + Brand Logo & Title */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Three-line hamburger menu button for Settings */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-xl bg-[#1D142E] hover:bg-[#251A3B] border border-[#362752] text-[#D0C4E0] hover:text-[#F5B35C] transition-all flex items-center justify-center shadow-sm group"
            title="Open Platform Settings & Templates"
          >
            <Menu className="w-4 h-4 text-[#F5B35C] group-hover:scale-110 transition-transform" />
          </button>

          {/* Brand Logo & Title */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Click to scroll to top"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#E87459] via-[#F5B35C] to-white flex items-center justify-center text-[#0E0917] font-bold text-xs shadow-[0_0_12px_rgba(245,179,92,0.4)] group-hover:scale-105 transition-transform">
              ✦
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-[0.2em] text-white uppercase font-sans group-hover:text-[#F5B35C] transition-colors">
                ORCHESTRATOR
              </span>
              <span className="text-[9px] text-[#A394B8] font-mono tracking-wider">
                AUTONOMOUS AI WORKFLOWS
              </span>
            </div>
          </div>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-[#A394B8]">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="hover:text-[#F5B35C] transition-colors"
          >
            Heading & Overview
          </button>
          <button
            onClick={() => document.getElementById('workspace-view')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-white hover:text-[#F5B35C] transition-colors"
          >
            Workspace Canvas
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="hover:text-white cursor-pointer transition-colors flex items-center gap-1"
          >
            <span>Settings</span>
          </button>
        </div>

        {/* Right Status & Execution Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {workflow ? (
            <>
              <button
                onClick={handleToggleExecution}
                disabled={actionLoading || workflow.status === 'completed'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-md ${
                  isWorkflowActive
                    ? 'bg-[#E87459]/20 border border-[#E87459]/60 text-[#FFC4B3] hover:bg-[#E87459]/30'
                    : isWorkflowPaused
                    ? 'bg-white text-[#0E0917] hover:bg-[#F5B35C]'
                    : 'bg-[#1D142E] text-[#D0C4E0] hover:bg-[#251A3B] border border-[#362752]'
                }`}
              >
                {isWorkflowActive ? (
                  <>
                    <Pause className="w-3 h-3 fill-[#FFC4B3] text-[#FFC4B3]" />
                    <span className="hidden sm:inline">Stop</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span className="hidden sm:inline">Resume</span>
                  </>
                )}
              </button>

              <div className="px-2.5 py-1 rounded-full border border-[#362752] bg-[#171026] text-[11px] font-mono font-medium flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isWorkflowActive
                      ? 'bg-[#F5B35C] animate-ping'
                      : isWorkflowWaitingApproval
                      ? 'bg-[#E87459] animate-pulse'
                      : workflow.status === 'completed'
                      ? 'bg-[#4EAA77]'
                      : 'bg-[#A394B8]'
                  }`}
                />
                <span className="text-[#D0C4E0] capitalize">{workflow.status.replace('_', ' ')}</span>
              </div>
            </>
          ) : (
            <div className="px-2.5 py-1 rounded-full border border-[#362752] text-[11px] font-mono text-[#A394B8]">
              Ready
            </div>
          )}
        </div>
      </nav>

      {/* 2. Natural Editorial Hero Header */}
      <header className="relative border-b border-[#251A3B] bg-gradient-to-b from-[#160F25] via-[#1D142E] to-[#120D1D] px-6 pt-10 pb-9 shrink-0 overflow-hidden">
        {/* Subtle background ambient mountain glow */}
        <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E87459] via-[#F5B35C]/30 to-transparent blur-3xl"></div>

        <div className="max-w-4xl mx-auto flex flex-col items-center text-center relative z-10">
          {/* Pure Heading: ORCHESTRATE */}
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white uppercase drop-shadow-md mb-6">
            ORCHESTRATE
          </h1>

          {/* Objective Prompt Bar with High-Contrast White Pill Button */}
          <div className="w-full max-w-2xl flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative flex-1 w-full">
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
                placeholder="Enter your plain-English objective (e.g., 'Onboard Maya as Backend Engineer')..."
                className="w-full px-5 py-3 rounded-full bg-[#181128]/90 border border-[#362752] focus:border-[#F5B35C] focus:ring-1 focus:ring-[#F5B35C] text-xs sm:text-sm text-white placeholder-[#8A79A3] transition-all outline-none shadow-inner"
              />
            </div>

            {/* Signature White Pill Button */}
            <button
              onClick={() => handleCreateWorkflow()}
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-white text-[#0E0917] hover:bg-[#F5B35C] hover:text-[#0E0917] shadow-[0_4px_15px_rgba(255,255,255,0.2)] hover:shadow-[0_4px_20px_rgba(245,179,92,0.4)] transition-all transform active:scale-95 disabled:opacity-50 shrink-0"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0E0917]" />
                  <span>Planning...</span>
                </>
              ) : (
                <>
                  <span>Plan & Orchestrate</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Split-Screen Workspace */}
      <main
        id="workspace-view"
        className="w-full h-[calc(100vh-53px)] min-h-[620px] flex flex-col relative shrink-0 overflow-hidden"
      >
        {/* Navigation / Layout Toolbar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-[#251A3B] bg-[#120D1D] z-20 shrink-0">
          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-[#181128] p-0.5 rounded-full border border-[#362752] text-xs">
              <button
                onClick={() => setLayoutMode('split')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-medium transition-all ${
                  layoutMode === 'split'
                    ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                    : 'text-[#A394B8] hover:text-white'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split Screen</span>
              </button>
              <button
                onClick={() => setLayoutMode('canvas-only')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-medium transition-all ${
                  layoutMode === 'canvas-only'
                    ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                    : 'text-[#A394B8] hover:text-white'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>DAG Canvas</span>
              </button>
              <button
                onClick={() => setLayoutMode('feed-only')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-medium transition-all ${
                  layoutMode === 'feed-only'
                    ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                    : 'text-[#A394B8] hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Live Narrative & Audit</span>
              </button>
            </div>

            {workflow && (
              <span className="hidden md:inline-flex items-center gap-2 text-xs text-[#A394B8] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F5B35C]"></span>
                {workflow.tasks.length} Nodes · {workflow.audit_logs.length} Events
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Notice if Sign-off Needed */}
            {isWorkflowWaitingApproval && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E87459]/20 border border-[#E87459]/60 text-[#FFC4B3] text-xs font-semibold animate-pulse shadow-md">
                <ShieldAlert className="w-3.5 h-3.5 text-[#E87459]" />
                <span>Human sign-off required</span>
              </div>
            )}
          </div>
        </div>

        {/* View Contents: Side-by-Side Graph + Live Feed */}
        <div className="flex-1 relative overflow-hidden bg-[#0E0917]">
          <div className="w-full h-full flex flex-row overflow-hidden">
            {/* Left Side: Directed Acyclic Graph Canvas */}
            {(layoutMode === 'split' || layoutMode === 'canvas-only') && (
              <div className="flex-1 h-full relative overflow-hidden">
                {workflow && workflow.tasks.length > 0 ? (
                  <WorkflowGraph
                    tasks={workflow.tasks}
                    selectedTask={selectedTask}
                    onSelectTask={(task) => setSelectedTask(task)}
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#0E0917]">
                    <div className="w-16 h-16 rounded-3xl bg-[#F5B35C]/10 border border-[#F5B35C]/30 flex items-center justify-center text-[#F5B35C] mb-4 shadow-[0_0_30px_rgba(245,179,92,0.15)]">
                      <Compass className="w-8 h-8 animate-spin-slow" />
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-wide">Interactive DAG Canvas Ready</h3>
                    <p className="text-xs text-[#A394B8] max-w-md mt-1.5 leading-relaxed">
                      Enter an objective above or open Settings (☰) to select a workflow template.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Right Side: Live Text Execution Stream */}
            {(layoutMode === 'split' || layoutMode === 'feed-only') && (
              <div
                className={`${
                  layoutMode === 'split' ? 'w-[400px] xl:w-[460px]' : 'flex-1 max-w-4xl mx-auto'
                } h-full shrink-0 relative overflow-hidden`}
              >
                <LiveExecutionFeed
                  tasks={workflow?.tasks || []}
                  auditLogs={workflow?.audit_logs || []}
                  selectedTask={selectedTask}
                  onSelectTask={(task) => setSelectedTask(task)}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  workflowStatus={workflow?.status || 'idle'}
                />
              </div>
            )}
          </div>
        </div>

        {/* Slide-Over Inspector Drawer for Tasks */}
        <NodeInspector
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </main>

      {/* Slide-Over Settings Drawer (Triggered by 3-line hamburger menu at the top) */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed left-0 top-0 bottom-0 w-full max-w-md sm:max-w-lg bg-[#160F25] border-r border-[#362752] z-50 flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-[#2B1E42] bg-[#1D142E]">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#F5B35C]/15 border border-[#F5B35C]/35 text-[#F5B35C]">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Platform Settings & Templates</h3>
                    <p className="text-[11px] text-[#A394B8]">Configure models, governance & load scenarios</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1.5 rounded-lg text-[#A394B8] hover:text-white hover:bg-[#251A3B] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-hidden">
                <SettingsBox
                  onSelectPreset={(presetObjective) => {
                    setObjective(presetObjective);
                    handleCreateWorkflow(presetObjective);
                    setIsSettingsOpen(false);
                  }}
                  onCloseSettings={() => setIsSettingsOpen(false)}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
