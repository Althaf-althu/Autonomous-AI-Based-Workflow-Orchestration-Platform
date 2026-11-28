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
  ChevronUp,
  ChevronDown,
  Sparkles
} from 'lucide-react';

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
  const [heroCollapsed, setHeroCollapsed] = useState(false);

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
      // Automatically collapse the giant hero banner once planned so DAG canvas gets full height!
      setHeroCollapsed(true);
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
    <div className="flex flex-col min-h-screen w-screen overflow-x-hidden bg-[#0E0917] text-[#FDF8F0]">
      {/* 1. Sticky Notosan Top Navigation Bar */}
      <nav className="sticky top-0 border-b border-[#251A3B]/90 bg-[#120D1D]/95 backdrop-blur-md px-4 sm:px-6 py-2.5 z-40 shrink-0 flex items-center justify-between gap-3">
        {/* Brand Logo & Eyebrow */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#E87459] via-[#F5B35C] to-white flex items-center justify-center text-[#0E0917] font-bold text-xs shadow-[0_0_12px_rgba(245,179,92,0.4)]">
            ✦
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold tracking-[0.2em] text-white uppercase font-sans">
              NOTOSAN ORCHESTRATOR
            </span>
            <span className="text-[9px] text-[#A394B8] font-mono tracking-wider">
              能登山 · AGENTIC DAG ENGINE
            </span>
          </div>
        </div>

        {/* Compact Prompt Bar in Header when Hero is Collapsed */}
        {heroCollapsed ? (
          <div className="flex-1 max-w-xl mx-2 hidden sm:flex items-center gap-2">
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
              placeholder="Objective (e.g. Onboard Maya as Backend Engineer)..."
              className="w-full px-3.5 py-1.5 rounded-full bg-[#181128] border border-[#362752] focus:border-[#F5B35C] text-xs text-white placeholder-[#8A79A3] outline-none transition-all"
            />
            <button
              onClick={() => handleCreateWorkflow()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#0E0917] hover:bg-[#F5B35C] transition-all shrink-0 shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0E0917]" />
              ) : (
                <>
                  <span>Plan</span>
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-[#A394B8]">
            <span className="text-white hover:text-[#F5B35C] cursor-pointer transition-colors">Workspace Canvas</span>
            <span className="hover:text-white cursor-pointer transition-colors">Live Narrative</span>
            <span className="hover:text-white cursor-pointer transition-colors">Governance & HITL</span>
          </div>
        )}

        {/* Right Status & Hero Toggle Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {workflow && (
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
          )}

          {/* Toggle Hero Collapse/Expand Button */}
          <button
            onClick={() => setHeroCollapsed(!heroCollapsed)}
            title={heroCollapsed ? 'Expand Header Banner' : 'Collapse Header Banner to give DAG Canvas full screen'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-[#1D142E] hover:bg-[#251A3B] border border-[#362752] text-[#D0C4E0] transition-colors"
          >
            {heroCollapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-[#F5B35C]" />
                <span className="hidden sm:inline text-[11px]">Expand Banner</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-[#A394B8]" />
                <span className="hidden sm:inline text-[11px]">Collapse Header</span>
              </>
            )}
          </button>
        </div>
      </nav>

      {/* 2. Collapsible Editorial Hero Section */}
      <AnimatePresence initial={false}>
        {!heroCollapsed && (
          <motion.header
            key="hero-banner"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="relative border-b border-[#251A3B] bg-gradient-to-b from-[#160F25] via-[#1D142E] to-[#120D1D] px-6 pt-5 pb-5 z-20 shrink-0 overflow-hidden"
          >
            {/* Subtle background ambient mountain glow */}
            <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E87459] via-[#F5B35C]/30 to-transparent blur-3xl"></div>

            <div className="max-w-4xl mx-auto flex flex-col items-center text-center relative z-10">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#251A3B]/80 border border-[#4B3673]/60 text-[#F5B35C] text-[10px] sm:text-[11px] font-semibold tracking-widest uppercase mb-2 shadow-sm backdrop-blur-md">
                <span>山 JOURNEY TO AUTONOMOUS FRONTIERS</span>
                <span className="w-1 h-1 rounded-full bg-[#E87459]"></span>
                <span>NOTOSAN</span>
              </div>

              {/* Giant Editorial Serif Heading (matching the pin's "VISITE" typography) */}
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tight text-white uppercase drop-shadow-md mb-1.5">
                ORCHESTRATE
              </h1>

              {/* Subtitle */}
              <p className="text-xs text-[#D0C4E0] max-w-lg font-normal leading-relaxed mb-4">
                Agentic DAG decomposition, real-time visual graph synthesis, and consequential human-in-the-loop governance.
              </p>

              {/* Objective Prompt Bar with Notosan High-Contrast White Pill Button */}
              <div className="w-full max-w-2xl flex flex-col sm:flex-row items-center gap-2">
                <div className="relative flex-1 w-full">
                  <input
                    type="text"
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
                    placeholder="Enter your plain-English objective (e.g., 'Onboard Maya as Backend Engineer')..."
                    className="w-full px-4 py-2.5 rounded-full bg-[#181128]/90 border border-[#362752] focus:border-[#F5B35C] focus:ring-1 focus:ring-[#F5B35C] text-xs sm:text-sm text-white placeholder-[#8A79A3] transition-all outline-none shadow-inner"
                  />
                </div>

                {/* Signature "Start the journey"-style White Pill Button */}
                <button
                  onClick={() => handleCreateWorkflow()}
                  disabled={loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-white text-[#0E0917] hover:bg-[#F5B35C] hover:text-[#0E0917] shadow-[0_4px_15px_rgba(255,255,255,0.2)] hover:shadow-[0_4px_20px_rgba(245,179,92,0.4)] transition-all transform active:scale-95 disabled:opacity-50 shrink-0"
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

              {/* Preset Scenarios */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="text-[10px] font-medium text-[#A394B8]">Presets:</span>
                <button
                  onClick={() => {
                    const text = 'Onboard Maya as Backend Engineer starting Monday';
                    setObjective(text);
                    handleCreateWorkflow(text);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-[#1D142E] hover:bg-[#251A3B] border border-[#362752] text-[#D0C4E0] text-[10px] transition-colors flex items-center gap-1"
                >
                  <span>✦ Employee Onboarding (HITL Laptop + Slack)</span>
                </button>
                <button
                  onClick={() => {
                    const text = 'Provision production environment and deploy backend API';
                    setObjective(text);
                    handleCreateWorkflow(text);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-[#1D142E] hover:bg-[#251A3B] border border-[#362752] text-[#D0C4E0] text-[10px] transition-colors flex items-center gap-1"
                >
                  <span>🚀 Cloud Infrastructure & Deployment</span>
                </button>
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* 3. Main Split-Screen Workspace: Directed Acyclic Graph Canvas + Live Text Feed */}
      <main
        className={`flex-1 flex flex-col relative ${
          heroCollapsed ? 'h-[calc(100vh-53px)]' : 'h-[calc(100vh-320px)] min-h-[500px]'
        } transition-all duration-300 overflow-hidden`}
      >
        {/* Navigation / Layout Toolbar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-[#251A3B] bg-[#120D1D] z-20 shrink-0">
          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-[#181128] p-0.5 rounded-full border border-[#362752] text-xs">
              <button
                onClick={() => setLayoutMode('split')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${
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
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${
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
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${
                  layoutMode === 'feed-only'
                    ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                    : 'text-[#A394B8] hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Text Feed & Audit</span>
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

            {/* Canvas Fullscreen Maximize Pill */}
            {!heroCollapsed && (
              <button
                onClick={() => setHeroCollapsed(true)}
                className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#181128] hover:bg-[#251A3B] border border-[#362752] text-[#A394B8] hover:text-white transition-colors"
                title="Expand DAG Canvas & Live Feed to Full Height"
              >
                <ChevronUp className="w-3.5 h-3.5 text-[#F5B35C]" />
                <span>Maximize Workspace</span>
              </button>
            )}
          </div>
        </div>

        {/* View Contents: Side-by-Side Graph + Live Feed */}
        <div className="flex-1 relative overflow-hidden bg-[#0E0917]">
          {!workflow ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-3xl bg-[#F5B35C]/10 border border-[#F5B35C]/30 flex items-center justify-center text-[#F5B35C] mb-4 shadow-[0_0_30px_rgba(245,179,92,0.15)]">
                <Compass className="w-8 h-8 animate-spin-slow" />
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">No Active Workflow</h3>
              <p className="text-xs text-[#A394B8] max-w-md mt-1.5 leading-relaxed">
                Click <strong>"Plan & Orchestrate"</strong> or select a preset scenario above to convert a plain-English objective into a live interactive Directed Acyclic Graph side-by-side with real-time text narrative.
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
