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
  Check,
  Users,
  CloudLightning,
  AlertOctagon,
  ShieldAlert,
  Server,
  Workflow as WorkflowIcon,
  Terminal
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
      title: 'Employee Onboarding & Hardware HITL',
      tag: 'IDENTITY / HITL',
      prompt: 'Onboard Maya as Backend Engineer starting Monday',
      icon: <Users className="w-4 h-4 text-[#DEB887]" />,
      desc: 'Provisions corporate mailbox, links GitHub repository access, pauses at consequential laptop order gate for sign-off, and sends Slack welcoming packet.'
    },
    {
      id: 'cloud_deploy',
      title: 'Multi-Tier Cloud Infrastructure & VPC',
      tag: 'DEVOPS / K8S',
      prompt: 'Provision production environment and deploy backend API',
      icon: <CloudLightning className="w-4 h-4 text-[#FAF7F2]" />,
      desc: 'Validates VPC subnets (10.0.0.0/16), configures Route53 DNS, builds Docker container v2.4, deploys Kubernetes pods, and runs smoke tests.'
    },
    {
      id: 'incident_response',
      title: 'Resilient SRE Auto-Remediation',
      tag: 'SRE / FAILOVER',
      prompt: 'Detect API 500 error spike, isolate canary traffic, and rollback to last stable release',
      icon: <AlertOctagon className="w-4 h-4 text-[#D4A373]" />,
      desc: 'Gathers telemetry logs from Prometheus, isolates canary traffic, executes automated rollback, and notifies SRE on-call engineers via Slack.'
    },
    {
      id: 'security_audit',
      title: 'Compromised Token Revocation & Audit',
      tag: 'SECURITY / SOC2',
      prompt: 'Revoke compromised API tokens, rotate database credentials, and audit active IAM sessions',
      icon: <ShieldCheck className="w-4 h-4 text-[#8CD19D]" />,
      desc: 'Immediately revokes exposed service tokens, triggers AWS KMS rotation, audits active IAM sessions, and logs immutable event to Supabase.'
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
    <div className="h-full flex flex-col text-[#FAF7F2] select-text">
      {/* Top Segmented Tab Switcher */}
      <div className="p-3 border-b border-[#241C15] bg-[#110E0B] shrink-0">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#18130F] border border-[#2B221B] text-xs font-semibold">
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all font-mono text-[11px] ${
              activeTab === 'settings'
                ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] font-bold shadow-sm'
                : 'text-[#8E8071] hover:text-[#FAF7F2]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Settings & Presets</span>
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all font-mono text-[11px] ${
              activeTab === 'about'
                ? 'bg-gradient-to-r from-[#C28E52] to-[#DEB887] text-[#0C0A08] font-bold shadow-sm'
                : 'text-[#8E8071] hover:text-[#FAF7F2]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Architecture & Guide</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === 'about' ? (
          /* ================= ABOUT US & USER GUIDE ================= */
          <div className="space-y-6 text-xs leading-relaxed font-sans">
            {/* Banner Intro */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#1C1611] via-[#16120E] to-[#0E0C09] border border-[#30251C] shadow-lg relative overflow-hidden">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[#C28E52] to-[#DEB887] flex items-center justify-center text-[#0C0A08] font-bold text-xs shadow-sm">
                  ✦
                </div>
                <h3 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
                  Autonomous AI Orchestrator
                </h3>
              </div>
              <p className="text-[11px] text-[#C2B5A5] leading-relaxed">
                An industrial-grade autonomous orchestration platform that decomposes high-level natural language objectives into executable, self-healing Directed Acyclic Graphs (DAGs) with strict Human-in-the-Loop governance.
              </p>
            </div>

            {/* Core Architectural Pillars */}
            <div>
              <h4 className="text-[11px] font-mono font-bold text-[#DEB887] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#DEB887]" />
                <span>Core Architectural Pillars</span>
              </h4>
              <div className="space-y-2.5">
                <div className="p-3 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <strong className="text-white block text-xs mb-1 font-mono">1. Kahn's Topological Validation</strong>
                  <p className="text-[11px] text-[#8E8071]">
                    Evaluates multi-tier dependency graphs, prevents circular loops, and dynamically schedules independent branches to execute simultaneously using <code className="text-[#DEB887]">asyncio.gather</code>.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <strong className="text-white block text-xs mb-1 font-mono">2. Human-in-the-Loop (HITL) Gateways</strong>
                  <p className="text-[11px] text-[#8E8071]">
                    Consequential operations (financial disbursements, production deployments, token revocations) automatically halt at the boundary, awaiting explicit human approval or payload parameter modification.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <strong className="text-white block text-xs mb-1 font-mono">3. Self-Healing Transient Retries</strong>
                  <p className="text-[11px] text-[#8E8071]">
                    Network drops, rate-limits, or connection resets trigger exponential backoff retry routines with autonomous error classification, avoiding catastrophic workflow abortion.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <strong className="text-white block text-xs mb-1 font-mono">4. Real-Time Telemetry & PostgreSQL Audit</strong>
                  <p className="text-[11px] text-[#8E8071]">
                    Broadcasts instant Server-Sent Events (SSE) to the interactive React Flow canvas and commits cryptographic audit logs directly to Supabase PostgreSQL.
                  </p>
                </div>
              </div>
            </div>

            {/* How to Use This Project */}
            <div>
              <h4 className="text-[11px] font-mono font-bold text-[#8CD19D] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#3F8A58]" />
                <span>Operational Walkthrough</span>
              </h4>
              <div className="space-y-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <span className="font-mono text-[#DEB887] font-bold block mb-0.5">Step 1 · Enter Human Objective</span>
                  <p className="text-[#8E8071]">Type any operational goal into the top prompt bar (e.g. employee onboarding or VPC provisioning) or click any preset template in the Presets tab.</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <span className="font-mono text-[#DEB887] font-bold block mb-0.5">Step 2 · Autonomous Planning & DAG Generation</span>
                  <p className="text-[#8E8071]">Click <strong>Plan & Orchestrate</strong>. The planner decomposes the goal, computes prerequisite graph dependencies, and renders the canvas.</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <span className="font-mono text-[#DEB887] font-bold block mb-0.5">Step 3 · Parallel Execution & Real-Time Monitoring</span>
                  <p className="text-[#8E8071]">Watch ready nodes fan out and execute concurrently. Live status, logs, and progress are streamed in real time via SSE.</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <span className="font-mono text-[#DEB887] font-bold block mb-0.5">Step 4 · Operator Sign-off on HITL Gates</span>
                  <p className="text-[#8E8071]">When a consequential task pauses, review the parameters, make any inline adjustments, and click <strong>Approve</strong> to resume downstream tasks.</p>
                </div>
              </div>
            </div>

            {/* Quickstart Try Button */}
            <div className="pt-2">
              <button
                onClick={() => {
                  onSelectPreset('Onboard Maya as Backend Engineer starting Monday');
                }}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-mono font-bold bg-white text-[#0C0A08] hover:bg-[#DEB887] transition-all flex items-center justify-center gap-2 shadow-lg hover:scale-[1.01]"
              >
                <span>Launch Enterprise Demo Workflow</span>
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
                <label className="text-xs font-mono font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#DEB887]" />
                  <span>Workflow Scenarios</span>
                </label>
                <span className="text-[10px] text-[#8E8071] font-mono">1-click launch</span>
              </div>

              <div className="space-y-2">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => onSelectPreset(preset.prompt)}
                    className="p-3 rounded-xl bg-[#14100C] hover:bg-[#1C1611] border border-[#241C15] hover:border-[#DEB887]/60 transition-all cursor-pointer group shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-md bg-[#1E1712] border border-[#2E241C]">
                          {preset.icon}
                        </div>
                        <h4 className="text-xs font-bold text-white group-hover:text-[#DEB887] transition-colors">
                          {preset.title}
                        </h4>
                      </div>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#1E1712] text-[#DEB887] border border-[#2E241C]">
                        {preset.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8E8071] mt-1.5 line-clamp-2 leading-relaxed">
                      {preset.desc}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono pt-1.5 border-t border-[#1C1611]">
                      <span className="text-[#7A6C5D] truncate max-w-[220px]">
                        "{preset.prompt}"
                      </span>
                      <span className="text-[#DEB887] font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Load <Play className="w-2.5 h-2.5 fill-current" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <hr className="border-[#201A14]" />

            {/* 2. AI Model & Planning Engine */}
            <div className="space-y-3 font-sans">
              <label className="text-xs font-mono font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#C28E52]" />
                <span>LLM Planning Engine</span>
              </label>

              <div>
                <label className="text-[11px] text-[#8E8071] block mb-1 font-mono">Inference Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#14100C] border border-[#2B221B] focus:border-[#DEB887] text-xs text-white outline-none font-mono"
                >
                  <option value="nvidia/nemotron-3.5-lightning:free">Nvidia Nemotron 3.5 Lightning (High-Speed Free)</option>
                  <option value="meta-llama/llama-3.3-70b-instruct">Meta LLaMA 3.3 70B Instruct</option>
                  <option value="anthropic/claude-3.5-sonnet">Anthropic Claude 3.5 Sonnet</option>
                  <option value="openai/gpt-4o">OpenAI GPT-4o</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                  <span className="text-[#8E8071]">Sampling Temperature</span>
                  <span className="text-[#DEB887] font-bold">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-[#DEB887] cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-[#7A6C5D] mt-0.5 font-mono">
                  <span>0.0 (Deterministic)</span>
                  <span>1.0 (Creative)</span>
                </div>
              </div>
            </div>

            <hr className="border-[#201A14]" />

            {/* 3. Governance & HITL Controls */}
            <div className="space-y-3">
              <label className="text-xs font-mono font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3F8A58]" />
                <span>Governance & Self-Healing</span>
              </label>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                <div>
                  <span className="text-xs font-medium text-white block">Consequential HITL Sign-off</span>
                  <span className="text-[10px] text-[#8E8071]">Pause workflow at financial or production gates</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRequireHITL(!requireHITL)}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out ${
                    requireHITL ? 'bg-[#C28E52]' : 'bg-[#261E17]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                      requireHITL ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                <div>
                  <span className="text-xs font-medium text-white block">Autonomous Self-Healing</span>
                  <span className="text-[10px] text-[#8E8071]">Exponential backoff retry on transient failure</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoRetry(!autoRetry)}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out ${
                    autoRetry ? 'bg-[#C28E52]' : 'bg-[#261E17]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                      autoRetry ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {autoRetry && (
                <div className="p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                  <div className="flex items-center justify-between text-xs mb-1 font-mono">
                    <span className="text-[#8E8071]">Maximum Retries</span>
                    <span className="text-[#DEB887] font-bold">{maxRetries}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={maxRetries}
                    onChange={(e) => setMaxRetries(parseInt(e.target.value))}
                    className="w-full accent-[#DEB887] cursor-pointer"
                  />
                </div>
              )}
            </div>

            <hr className="border-[#201A14]" />

            {/* 4. Integrations & Notifications */}
            <div className="space-y-3">
              <label className="text-xs font-mono font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-[#DEB887]" />
                <span>Integrations & Telemetry</span>
              </label>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#14100C] border border-[#241C15]">
                <div>
                  <span className="text-xs font-medium text-white block">Slack Incoming Webhook</span>
                  <span className="text-[10px] text-[#8E8071]">Forward employee and alert payloads to channel</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSlackWebhookEnabled(!slackWebhookEnabled)}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out ${
                    slackWebhookEnabled ? 'bg-[#C28E52]' : 'bg-[#261E17]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                      slackWebhookEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-2.5 rounded-lg bg-[#14100C] border border-[#241C15] text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[#8E8071] font-mono">Persistence Engine</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#8CD19D] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3F8A58]"></span>
                    PostgreSQL / Supabase Connected
                  </span>
                </div>
                <p className="text-[10px] text-[#7A6C5D]">
                  All DAG nodes, executions, parameter modifications, and audit logs persist to cloud PostgreSQL.
                </p>
              </div>
            </div>

            {/* 5. Footer Actions */}
            <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#201A14]">
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono text-[#8E8071] hover:text-white bg-[#18130F] hover:bg-[#221B16] transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Defaults</span>
              </button>

              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-white text-[#0C0A08] hover:bg-[#DEB887] transition-all shadow-md active:scale-95"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{savedNotice ? 'Saved!' : 'Save Configuration'}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
