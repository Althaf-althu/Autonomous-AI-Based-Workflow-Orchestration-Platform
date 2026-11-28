import React, { useState } from 'react';
import {
  Sliders,
  Sparkles,
  ShieldCheck,
  Cpu,
  Bell,
  Database,
  CheckCircle2,
  RefreshCw,
  Play,
  RotateCcw,
  BookOpen,
  Info,
  Layers,
  ArrowRight,
  GitBranch,
  Check
} from 'lucide-react';

interface SettingsBoxProps {
  onSelectPreset: (objective: string) => void;
  onCloseSettings?: () => void;
}

export const SettingsBox: React.FC<SettingsBoxProps> = ({
  onSelectPreset,
}) => {
  // Tab switcher: 'settings' or 'about'
  const [activeTab, setActiveTab] = useState<'settings' | 'about'>('settings');

  // Settings state
  const [model, setModel] = useState('nvidia/nemotron-3.5-lightning:free');
  const [temperature, setTemperature] = useState(0.2);
  const [requireHITL, setRequireHITL] = useState(true);
  const [autoRetry, setAutoRetry] = useState(true);
  const [maxRetries, setMaxRetries] = useState(3);
  const [slackWebhookEnabled, setSlackWebhookEnabled] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const presets = [
    {
      id: 'onboarding',
      title: 'Employee Onboarding',
      tag: 'HITL Hardware + Slack',
      prompt: 'Onboard Maya as Backend Engineer starting Monday',
      icon: '👤',
      desc: 'Creates mailbox, invites to GitHub, pauses for laptop order approval, and notifies Slack channel.'
    },
    {
      id: 'cloud_deploy',
      title: 'Cloud Infrastructure & Deploy',
      tag: 'DevOps / Production',
      prompt: 'Provision production environment and deploy backend API',
      icon: '🚀',
      desc: 'Validates terraform spec, provisions VPC, deploys Kubernetes service, runs smoke tests.'
    },
    {
      id: 'incident_response',
      title: 'Incident Auto-Remediation',
      tag: 'SRE Resiliency',
      prompt: 'Detect API 500 error spike, isolate canary traffic, and rollback to last stable release',
      icon: '🚨',
      desc: 'Gathers telemetry logs, drains unhealthy traffic, triggers rollback, and pages on-call via Slack.'
    },
    {
      id: 'security_audit',
      title: 'Access Revocation & Audit',
      tag: 'Security & Compliance',
      prompt: 'Revoke compromised API tokens, rotate database credentials, and audit active IAM sessions',
      icon: '🛡️',
      desc: 'Expires active tokens, triggers KMS rotation, generates compliance audit report in Supabase.'
    }
  ];

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleReset = () => {
    setModel('nvidia/nemotron-3.5-lightning:free');
    setTemperature(0.2);
    setRequireHITL(true);
    setAutoRetry(true);
    setMaxRetries(3);
    setSlackWebhookEnabled(true);
  };

  return (
    <div className="h-full flex flex-col text-[#FDF8F0] select-text">
      {/* Top Segmented Tab Switcher */}
      <div className="p-3 border-b border-[#2B1E42] bg-[#140E22] shrink-0">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#1D142E] border border-[#362752] text-xs font-semibold">
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'settings'
                ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                : 'text-[#A394B8] hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Settings & Presets</span>
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'about'
                ? 'bg-gradient-to-r from-[#F5B35C] to-[#E87459] text-[#0E0917] font-bold shadow-sm'
                : 'text-[#A394B8] hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>About Us & Guide</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === 'about' ? (
          /* ================= ABOUT US & USER GUIDE ================= */
          <div className="space-y-6 text-xs leading-relaxed">
            {/* Banner Intro */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#251A3B] via-[#1D142E] to-[#120D1D] border border-[#4B3673]/60 shadow-lg relative overflow-hidden">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#E87459] to-[#F5B35C] flex items-center justify-center text-[#0E0917] font-bold text-xs">
                  ✦
                </div>
                <h3 className="text-sm font-bold text-white tracking-wide font-sans">
                  Autonomous AI Workflow Orchestrator
                </h3>
              </div>
              <p className="text-[11px] text-[#D0C4E0] leading-relaxed">
                An intelligent multi-agent platform designed to decompose high-level human objectives into live, self-healing, executable Directed Acyclic Graphs (DAGs) with strict Human-in-the-Loop governance.
              </p>
            </div>

            {/* What This Project Does */}
            <div>
              <h4 className="text-xs font-bold text-[#F5B35C] uppercase tracking-wider mb-2.5 flex items-center gap-1.5 font-sans">
                <Layers className="w-3.5 h-3.5 text-[#F5B35C]" />
                <span>What This Project Does</span>
              </h4>
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white block text-xs mb-1">1. Autonomous DAG Decomposition</strong>
                  <p className="text-[11px] text-[#A394B8]">
                    Given an open-ended goal (e.g. employee onboarding or infrastructure deployment), LLM planners intelligently analyze prerequisites, identify parallelizable steps, and dynamically construct a validated acyclic graph.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white block text-xs mb-1">2. Human-in-the-Loop (HITL) Governance</strong>
                  <p className="text-[11px] text-[#A394B8]">
                    Consequential tasks (such as ordering expensive laptops, database schema migrations, or production deployments) automatically halt execution and wait for human review, parameter editing, and approval before proceeding.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white block text-xs mb-1">3. Self-Healing & Intelligent Retries</strong>
                  <p className="text-[11px] text-[#A394B8]">
                    Detects transient failures (e.g. rate-limits or temporary network dropouts) and handles retries with exponential backoff and self-healing error analysis without crashing the overall workflow.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white block text-xs mb-1">4. Real-Time Visual Synthesis & Audit Trail</strong>
                  <p className="text-[11px] text-[#A394B8]">
                    Combines real-time Server-Sent Events (SSE) with interactive React Flow DAG animations, live execution logs, and full database persistence in Supabase PostgreSQL.
                  </p>
                </div>
              </div>
            </div>

            {/* How to Use This Project */}
            <div>
              <h4 className="text-xs font-bold text-[#8CE3B1] uppercase tracking-wider mb-2.5 flex items-center gap-1.5 font-sans">
                <Info className="w-3.5 h-3.5 text-[#4EAA77]" />
                <span>How to Use (Quickstart Guide)</span>
              </h4>
              <ol className="space-y-2 list-decimal list-inside text-[11px] text-[#D0C4E0]">
                <li className="p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white">Step 1: Enter an Objective</strong>
                  <p className="text-[#A394B8] mt-0.5 ml-4">
                    Type a plain-English request into the top prompt bar (e.g., <em>"Onboard Maya as Backend Engineer starting Monday"</em>) or click any preset template in the <strong>Settings & Presets</strong> tab.
                  </p>
                </li>
                <li className="p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white">Step 2: Plan & Orchestrate</strong>
                  <p className="text-[#A394B8] mt-0.5 ml-4">
                    Click the <strong>Plan & Orchestrate ▶</strong> button. The agentic planner will generate nodes, link upstream dependencies, and layout the interactive DAG.
                  </p>
                </li>
                <li className="p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white">Step 3: Watch Real-Time Execution</strong>
                  <p className="text-[#A394B8] mt-0.5 ml-4">
                    Scroll down to the workspace. Nodes and edges will pulse and flow in golden amber during execution and light up in emerald green upon successful completion.
                  </p>
                </li>
                <li className="p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <strong className="text-white">Step 4: Sign Off on Human Approvals</strong>
                  <p className="text-[#A394B8] mt-0.5 ml-4">
                    When consequential tasks pause (like ordering a developer laptop), review the parameters and click <strong>Approve</strong> or <strong>Reject</strong> in the side feed or node inspector.
                  </p>
                </li>
              </ol>
            </div>

            {/* Quickstart Try Button */}
            <div className="pt-2">
              <button
                onClick={() => {
                  onSelectPreset('Onboard Maya as Backend Engineer starting Monday');
                }}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-white text-[#0E0917] hover:bg-[#F5B35C] transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <span>Launch Demo Workflow Now</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          </div>
        ) : (
          /* ================= SETTINGS & PRESETS ================= */
          <>
            {/* 1. Preset Scenarios Section */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-bold text-white tracking-wide uppercase flex items-center gap-1.5 font-sans">
                  <Sparkles className="w-3.5 h-3.5 text-[#F5B35C]" />
                  <span>Workflow Templates</span>
                </label>
                <span className="text-[10px] text-[#A394B8] font-mono">Click to load & plan</span>
              </div>

              <div className="space-y-2">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => onSelectPreset(preset.prompt)}
                    className="p-3 rounded-xl bg-[#171026] hover:bg-[#201535] border border-[#2B1E42] hover:border-[#F5B35C]/60 transition-all cursor-pointer group shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{preset.icon}</span>
                        <h4 className="text-xs font-semibold text-white group-hover:text-[#F5B35C] transition-colors">
                          {preset.title}
                        </h4>
                      </div>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#251A3B] text-[#D0C4E0] border border-[#362752]">
                        {preset.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A394B8] mt-1 line-clamp-2 leading-relaxed">
                      {preset.desc}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="text-[#8A79A3] truncate max-w-[240px] font-mono">
                        "{preset.prompt}"
                      </span>
                      <span className="text-[#F5B35C] font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Load <Play className="w-2.5 h-2.5 fill-current" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <hr className="border-[#251A3B]" />

            {/* 2. AI Model & Planning Engine */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-white tracking-wide uppercase flex items-center gap-1.5 font-sans">
                <Cpu className="w-3.5 h-3.5 text-[#E87459]" />
                <span>LLM Planning Engine</span>
              </label>

              <div>
                <label className="text-[11px] text-[#A394B8] block mb-1">Active Planning Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#171026] border border-[#362752] focus:border-[#F5B35C] text-xs text-white outline-none"
                >
                  <option value="nvidia/nemotron-3.5-lightning:free">Nvidia Nemotron 3.5 Lightning (Free, Fast)</option>
                  <option value="meta-llama/llama-3.3-70b-instruct">Meta LLaMA 3.3 70B Instruct</option>
                  <option value="anthropic/claude-3.5-sonnet">Anthropic Claude 3.5 Sonnet</option>
                  <option value="openai/gpt-4o">OpenAI GPT-4o</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-[#A394B8]">Sampling Temperature</span>
                  <span className="font-mono text-[#F5B35C] font-bold">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-[#F5B35C] cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-[#8A79A3] mt-0.5 font-mono">
                  <span>0.0 (Deterministic)</span>
                  <span>1.0 (Creative)</span>
                </div>
              </div>
            </div>

            <hr className="border-[#251A3B]" />

            {/* 3. Governance & HITL Controls */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-white tracking-wide uppercase flex items-center gap-1.5 font-sans">
                <ShieldCheck className="w-3.5 h-3.5 text-[#4EAA77]" />
                <span>Governance & Human Sign-off</span>
              </label>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                <div>
                  <span className="text-xs font-medium text-white block">Consequential HITL Sign-off</span>
                  <span className="text-[10px] text-[#A394B8]">Pause workflow on financial or prod actions</span>
                </div>
                <input
                  type="checkbox"
                  checked={requireHITL}
                  onChange={(e) => setRequireHITL(e.target.checked)}
                  className="w-4 h-4 accent-[#4EAA77] cursor-pointer rounded"
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                <div>
                  <span className="text-xs font-medium text-white block">Autonomous Self-Healing</span>
                  <span className="text-[10px] text-[#A394B8]">Retry transient failures automatically</span>
                </div>
                <input
                  type="checkbox"
                  checked={autoRetry}
                  onChange={(e) => setAutoRetry(e.target.checked)}
                  className="w-4 h-4 accent-[#F5B35C] cursor-pointer rounded"
                />
              </div>

              {autoRetry && (
                <div className="p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#A394B8]">Maximum Retry Attempts</span>
                    <span className="font-mono text-[#F5B35C] font-bold">{maxRetries}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={maxRetries}
                    onChange={(e) => setMaxRetries(parseInt(e.target.value))}
                    className="w-full accent-[#F5B35C] cursor-pointer"
                  />
                </div>
              )}
            </div>

            <hr className="border-[#251A3B]" />

            {/* 4. Integrations & Notifications */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-white tracking-wide uppercase flex items-center gap-1.5 font-sans">
                <Bell className="w-3.5 h-3.5 text-[#F5B35C]" />
                <span>Integrations & Telemetry</span>
              </label>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42]">
                <div>
                  <span className="text-xs font-medium text-white block">Slack Webhook Delivery</span>
                  <span className="text-[10px] text-[#A394B8]">Send real employee & alert messages</span>
                </div>
                <input
                  type="checkbox"
                  checked={slackWebhookEnabled}
                  onChange={(e) => setSlackWebhookEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#E87459] cursor-pointer rounded"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#171026] border border-[#2B1E42] text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[#A394B8]">Persistence Layer</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#8CE3B1] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4EAA77]"></span>
                    Supabase Connected
                  </span>
                </div>
                <p className="text-[10px] text-[#8A79A3]">
                  Audit logs and workflow state persist in PostgreSQL with real-time SSE sync.
                </p>
              </div>
            </div>

            {/* 5. Footer Actions */}
            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-[#A394B8] hover:text-white bg-[#1D142E] hover:bg-[#251A3B] transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Defaults</span>
              </button>

              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0E0917] hover:bg-[#F5B35C] transition-colors shadow-md"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{savedNotice ? 'Saved!' : 'Save Settings'}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
