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
    <div className="min-h-screen w-full bg-[#0C0A08] text-[#FAF7F2] flex flex-col overflow-x-hidden selection:bg-[#C28E52] selection:text-[#0C0A08]">
      {/* 1. Sticky Precision Navigation Bar */}
      <nav className="sticky top-0 z-40 border-b border-[#241C15] bg-[#120E0B]/95 backdrop-blur-xl px-4 sm:px-6 py-2.5 shrink-0 flex items-center justify-between gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
        {/* Left: 3-line Menu Button + Brand Logo & Title */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Three-line hamburger menu button for Settings & Guide */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-lg bg-[#18130F] hover:bg-[#221B15] border border-[#2B221B] hover:border-[#DEB887]/60 text-[#DEB887] hover:text-white transition-all flex items-center justify-center shadow-inner group"
            title="Open Platform Settings & Architecture Guide"
          >
            <Menu className="w-4 h-4 text-[#DEB887] group-hover:scale-110 transition-transform" />
          </button>

          {/* Brand Logo & Title */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Scroll to top"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#C28E52] via-[#DEB887] to-white flex items-center justify-center text-[#0C0A08] font-black text-xs shadow-[0_0_15px_rgba(194,142,82,0.4)] group-hover:scale-105 transition-transform">
              ✦
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-[0.25em] text-white uppercase font-sans group-hover:text-[#DEB887] transition-colors leading-tight">
                ORCHESTRATOR
              </span>
              <span className="text-[8.5px] text-[#8E8071] font-mono tracking-widest uppercase">
                AUTONOMOUS AI WORKFLOWS
              </span>
            </div>
          </div>
        </div>

        {/* Center: Navigation Shortcuts */}
        <div className="hidden md:flex items-center gap-6 text-[11px] font-mono tracking-wider text-[#8E8071] uppercase">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="hover:text-[#DEB887] transition-colors"
          >
            Command Deck
          </button>
          <span className="text-[#30261D]">/</span>
          <button
            onClick={() => document.getElementById('workspace-view')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-white hover:text-[#DEB887] transition-colors flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#DEB887]"></span>
            <span>DAG Canvas</span>
          </button>
          <span className="text-[#30261D]">/</span>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="hover:text-white cursor-pointer transition-colors"
          >
            Settings & Guide
          </button>
        </div>

        {/* Right Status & Execution Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {workflow ? (
            <>
              <button
                onClick={handleToggleExecution}
                disabled={actionLoading || workflow.status === 'completed'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all shadow-md ${
                  isWorkflowActive
                    ? 'bg-[#C28E52]/20 border border-[#C28E52]/60 text-[#DEB887] hover:bg-[#C28E52]/30'
                    : isWorkflowPaused
                    ? 'bg-white text-[#0C0A08] hover:bg-[#DEB887]'
                    : 'bg-[#18130F] text-[#FAF7F2] hover:bg-[#241C15] border border-[#2B221B]'
                }`}
              >
                {isWorkflowActive ? (
                  <>
                    <Pause className="w-3 h-3 fill-[#DEB887] text-[#DEB887]" />
                    <span className="hidden sm:inline">Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span className="hidden sm:inline">Resume</span>
                  </>
                )}
              </button>

              <div className="px-2.5 py-1 rounded-lg border border-[#2B221B] bg-[#14100C] text-[10px] font-mono font-medium flex items-center gap-1.5 shadow-inner">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isWorkflowActive
                      ? 'bg-[#DEB887] animate-ping'
                      : isWorkflowWaitingApproval
                      ? 'bg-[#E5A044] animate-pulse'
                      : workflow.status === 'completed'
                      ? 'bg-[#3F8A58]'
                      : 'bg-[#8E8071]'
                  }`}
                />
                <span className="text-[#D8CEBF] uppercase tracking-wider">{workflow.status.replace('_', ' ')}</span>
              </div>
            </>
          ) : (
            <div className="px-2.5 py-1 rounded-lg border border-[#2B221B] bg-[#14100C] text-[10px] font-mono text-[#8E8071] tracking-wider uppercase flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8CD19D]"></span>
              <span>ENGINE READY</span>
            </div>
          )}
        </div>
      </nav>

      {/* 2. Editorial Hero Header with Pure ORCHESTRATE Display */}
      <header className="relative border-b border-[#241C15] bg-gradient-to-b from-[#14100C] via-[#100D0A] to-[#0C0A08] px-6 pt-12 pb-10 shrink-0 overflow-hidden">
        {/* Subtle background ambient golden fawn glow */}
        <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#C28E52] via-[#DEB887]/20 to-transparent blur-3xl"></div>
        {/* Subtle spotted deer canvas texture */}
        <div className="absolute inset-0 pointer-events-none bg-spotted-canvas opacity-40"></div>

        <div className="max-w-4xl mx-auto flex flex-col items-center text-center relative z-10">
          {/* Pure Heading: ORCHESTRATE */}
          <h1 className="font-display text-5xl sm:text-7xl md:text-8xl tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#FAF7F2] to-[#DEB887] uppercase drop-shadow-md mb-4 select-none">
            ORCHESTRATE
          </h1>

          {/* Hairline Divider with Diamond Center Glyph */}
          <div className="flex items-center gap-3 w-48 mb-6 opacity-60">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C28E52]"></div>
            <span className="text-[#DEB887] text-[10px]">✦</span>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C28E52]"></div>
          </div>

          {/* Precision Command Deck Prompt Bar */}
          <div className="w-full max-w-2xl flex flex-col sm:flex-row items-center gap-2 p-1.5 rounded-2xl bg-[#14100C]/90 border border-[rgba(194,142,82,0.25)] shadow-[0_20px_40px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
            <div className="relative flex-1 w-full flex items-center px-3.5 gap-2.5">
              <span className="text-[#DEB887] font-mono text-sm font-bold select-none">❯_</span>
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkflow()}
                placeholder="Enter objective (e.g., 'Onboard Maya as Backend Engineer starting Monday')..."
                className="w-full py-2 bg-transparent text-xs sm:text-sm text-white placeholder-[#736556] transition-all outline-none font-sans"
              />
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-mono text-[#736556] border border-[#2B221B] select-none">
                ENTER ↵
              </span>
            </div>

            {/* Signature Porcelain White / Golden Fawn Action Button */}
            <button
              onClick={() => handleCreateWorkflow()}
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-[#0C0A08] hover:bg-[#DEB887] hover:text-[#0C0A08] shadow-[0_4px_16px_rgba(255,255,255,0.2)] hover:shadow-[0_4px_24px_rgba(222,184,135,0.4)] transition-all transform active:scale-95 disabled:opacity-50 shrink-0 uppercase tracking-wider font-mono"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0C0A08]" />
                  <span>Planning DAG...</span>
                </>
              ) : (
                <>
                  <span>Plan & Orchestrate</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </>
              )}
            </button>
          </div>

          {/* Understated Technical Telemetry Ribbon */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[9.5px] font-mono uppercase tracking-widest text-[#736556]">
            <span>Kahn's DAG Validation</span>
            <span className="text-[#C28E52]/40">•</span>
            <span>Parallel Async Concurrency</span>
            <span className="text-[#C28E52]/40">•</span>
            <span>HITL Consequential Gate</span>
            <span className="text-[#C28E52]/40">•</span>
            <span>Exponential Retries</span>
            <span className="text-[#C28E52]/40">•</span>
            <span>Supabase PostgreSQL Audit</span>
          </div>
        </div>
      </header>

      {/* 3. Main Split-Screen Workspace */}
      <main
        id="workspace-view"
        className="w-full h-[calc(100vh-53px)] min-h-[620px] flex flex-col relative shrink-0 overflow-hidden"
      >
        {/* Navigation / Layout Toolbar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-[#241C15] bg-[#110E0B] z-20 shrink-0">
          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-[#18130F] p-0.5 rounded-lg border border-[#2B221B] text-xs font-mono">
              <button
                onClick={() => setLayoutMode('split')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  layoutMode === 'split'
                    ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] shadow-sm'
                    : 'text-[#8E8071] hover:text-[#FAF7F2]'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split View</span>
              </button>
              <button
                onClick={() => setLayoutMode('canvas-only')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  layoutMode === 'canvas-only'
                    ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] shadow-sm'
                    : 'text-[#8E8071] hover:text-[#FAF7F2]'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>DAG Canvas</span>
              </button>
              <button
                onClick={() => setLayoutMode('feed-only')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  layoutMode === 'feed-only'
                    ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] shadow-sm'
                    : 'text-[#8E8071] hover:text-[#FAF7F2]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Live Feed & Audit</span>
              </button>
            </div>

            {workflow && (
              <span className="hidden md:inline-flex items-center gap-2 text-[10.5px] text-[#8E8071] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DEB887]"></span>
                {workflow.tasks.length} Nodes · {workflow.audit_logs.length} Immutable Events
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Notice if Sign-off Needed */}
            {isWorkflowWaitingApproval && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E5A044]/20 border border-[#E5A044]/60 text-[#FAD596] text-[11px] font-mono font-semibold animate-pulse shadow-md">
                <ShieldAlert className="w-3.5 h-3.5 text-[#E5A044]" />
                <span>Human sign-off required</span>
              </div>
            )}
          </div>
        </div>

        {/* View Contents: Side-by-Side Graph + Live Feed */}
        <div className="flex-1 relative overflow-hidden bg-[#0C0A08]">
          <div className="w-full h-full flex flex-row overflow-hidden">
            {/* Left Side: Directed Acyclic Graph Canvas */}
            {(layoutMode === 'split' || layoutMode === 'canvas-only') && (
              <div className="flex-1 h-full relative overflow-hidden bg-[#0C0A08]">
                {workflow && workflow.tasks.length > 0 ? (
                  <WorkflowGraph
                    tasks={workflow.tasks}
                    selectedTask={selectedTask}
                    onSelectTask={(task) => setSelectedTask(task)}
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#0C0A08] bg-spotted-canvas relative">
                    <div className="w-14 h-14 rounded-2xl bg-[#18130F] border border-[#2B221B] flex items-center justify-center text-[#DEB887] mb-4 shadow-[0_0_30px_rgba(194,142,82,0.15)]">
                      <Compass className="w-7 h-7" />
                    </div>
                    <h3 className="text-base font-bold text-white tracking-wide font-sans">Autonomous DAG Canvas Ready</h3>
                    <p className="text-xs text-[#8E8071] max-w-sm mt-1.5 leading-relaxed">
                      Enter an objective above or click a scenario below to synthesize a validated execution graph:
                    </p>

                    {/* Quick Starter Chips */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-lg">
                      <button
                        onClick={() => {
                          setObjective('Onboard Maya as Backend Engineer starting Monday');
                          handleCreateWorkflow('Onboard Maya as Backend Engineer starting Monday');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#14100C] hover:bg-[#1E1712] border border-[#241C15] hover:border-[#DEB887]/60 text-xs text-[#DEB887] font-mono transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <span>✦</span>
                        <span>Employee Onboarding & HITL</span>
                      </button>
                      <button
                        onClick={() => {
                          setObjective('Provision production environment and deploy backend API');
                          handleCreateWorkflow('Provision production environment and deploy backend API');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#14100C] hover:bg-[#1E1712] border border-[#241C15] hover:border-[#DEB887]/60 text-xs text-[#FAF7F2] font-mono transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <span>✦</span>
                        <span>Cloud VPC & K8s Deploy</span>
                      </button>
                      <button
                        onClick={() => {
                          setObjective('Revoke compromised API tokens, rotate database credentials, and audit active IAM sessions');
                          handleCreateWorkflow('Revoke compromised API tokens, rotate database credentials, and audit active IAM sessions');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#14100C] hover:bg-[#1E1712] border border-[#241C15] hover:border-[#DEB887]/60 text-xs text-[#DEB887] font-mono transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <span>✦</span>
                        <span>Security Audit & Revocation</span>
                      </button>
                    </div>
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

      {/* Slide-Over Settings Drawer in Spotted Deer Charcoal & Fawn */}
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
              className="fixed left-0 top-0 bottom-0 w-full max-w-md sm:max-w-lg bg-[#181410] border-r border-[#382E24] z-50 flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-[#2A231C] bg-[#1E1914]">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#C28E52]/20 border border-[#C28E52]/40 text-[#DEB887]">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Platform Settings & Templates</h3>
                    <p className="text-[11px] text-[#A89B8C]">Configure models, governance & load scenarios</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1.5 rounded-lg text-[#A89B8C] hover:text-white hover:bg-[#28211A] transition-colors"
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
