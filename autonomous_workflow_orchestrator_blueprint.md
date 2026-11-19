
# Autonomous AI-Based Workflow Orchestration Platform — Project Blueprint

> **Purpose of this file:** Drop this blueprint into **Antigravity IDE** so it can analyze the full problem statement, architecture, n8n-style live graph UI specification, and 100% open-source / free-tier tech stack before generating code.

---

## 1. Original Problem Context & Challenge Scope

**Problem Context:**
Organizations routinely perform complex workflows involving multiple applications, data sources, approvals, and dependencies. Manual coordination is slow, difficult to audit, and vulnerable to interruptions when tasks fail or requirements change.

**Core Challenge Requirements (Do Not Drift From These):**
1. **Objective-to-Plan Conversion:** Convert a user's high-level, plain-English objective into an executable **Directed Acyclic Graph (DAG)** of tasks.
2. **Specialized Delegation:** Delegate each task in the plan to specialized agents or standardized tools (APIs, database actions, notifications, etc.).
3. **Dependency Tracking:** Enforce execution order so downstream tasks wait for upstream dependencies while independent tasks run in parallel.
4. **Monitoring & Failure Recovery:** Monitor task progress in real time, retry transient failures with backoff, and trigger AI **replanning** when a task permanently fails or requirements change.
5. **Human-in-the-Loop Approvals:** Pause execution before consequential or high-risk actions (`requires_approval = true`) and wait for explicit human **Approve / Reject / Edit** input.
6. **Auditable Record:** Maintain an immutable, append-only **Audit Log** recording every generated plan, state transition, tool input/output, error, recovery attempt, and human decision.

---

## 2. 100% Open-Source & Zero-Cost Tech Stack

Every component below is open source and/or offers a **free tier with no credit card required**.

| Layer | Choice | License / Cost | Role in This Project |
| :--- | :--- | :--- | :--- |
| **Backend API** | [FastAPI](https://github.com/fastapi/fastapi) (Python 3.11+) | MIT / Free | REST endpoints + Server-Sent Events (SSE) stream for live graph updates. |
| **Agentic Orchestrator** | [LangGraph](https://github.com/langchain-ai/langgraph) | MIT / Free | Stateful workflow graph, dependency execution, `interrupt()` for human approval, and recovery cycles. |
| **Database** | SQLite (local) / PostgreSQL via [Neon](https://neon.com/pricing) or [Supabase](https://supabase.com/pricing) | Open Source / $0 Free Tier (No Card) | Stores `workflows`, `tasks`, `dependencies`, and append-only `audit_logs`. |
| **Frontend Framework** | React + Vite + TypeScript + Tailwind CSS | MIT / Free | Clean, responsive web dashboard. |
| **n8n-Style Graph Engine** | [React Flow (`@xyflow/react`)](https://github.com/xyflow/xyflow) | MIT / Free | Interactive node-and-edge canvas showing live task flow, progress, and branching. |
| **Animations & Transitions** | [Motion (`motion/react`)](https://github.com/motiondivision/motion) | MIT / Free | Smooth window-to-window transitions, drawer slides, and node state animations. |
| **Containerization** | Docker + Docker Compose | Apache-2.0 / Free | Local development and portable deployment. |

### Free LLM API Keys (No Credit Card Required)
Use an OpenAI-compatible client or LangChain wrapper so the user can swap providers via `.env` without changing code:
- **[GroqCloud](https://console.groq.com/keys)** — Free tier with no credit card required ([30,000 tokens/min, 14,400 requests/day](https://www.getaiperks.com/en/ai/groq-free-tier-2026) on fast open-source models like Llama and Qwen).
- **[Google AI Studio](https://aistudio.google.com/docs/api-key)** — [Free tier for Gemini models](https://aistudio.google.com/docs/pricing) with no credit card required (great for structured JSON DAG planning).
- **[OpenRouter (`:free` models)](https://openrouter.ai/openrouter/free)** — $0 models with no credit card required ([20 requests/min, 50 requests/day](https://www.requesty.ai/blog/openrouter-free-models)).
- **Ollama (Optional Local)** — 100% offline open-source model inference with zero API keys or rate limits.

### Free Deployment Plan (No Credit Card Required)
- **Backend Container:** [Render](https://render.com/hosting/docker) (free Docker web service, no credit card; spins down after 15 idle minutes) or [DeployVera](https://deployvera.com/en/free-docker-hosting) (free Docker hosting, no credit card, no idle sleep).
- **Database:** [Neon](https://neon.com/pricing) (permanent free Serverless Postgres, 1 GB storage per project, no credit card) or [Supabase](https://supabase.com/pricing) (free Postgres, 500 MB storage, no credit card).
- **Frontend UI:** GitHub Pages, Cloudflare Pages, or Vercel (free static hosting, no credit card).

---

## 3. n8n-Style Live Visual Graph & UI/UX Specification

The UI must feel **human-crafted, calm, and legible**—avoiding generic "AI-generated" neon gradients, cluttered cards, or robotic copy.

### Visual & Copy Principles
- **Typography & Tone:** Clean geometric sans-serif (`Plus Jakarta Sans` or `Inter`) for UI labels and `JetBrains Mono` for task IDs, timestamps, and payloads. Use plain, friendly language (e.g., *"Waiting for manager sign-off"* instead of *"INTERRUPT_STATE_PENDING"*).
- **Smooth Window & View Transitions:** Use `motion/react` (`AnimatePresence`, shared `layoutId` tabs) for fluid transitions between the **Workflow Canvas**, **Approval Inbox**, and **Audit Timeline** views, plus spring-animated slide-over inspectors.

### Live Automated Graph Behavior (`@xyflow/react`)
1. **Objective Prompt Bar:** User enters a high-level goal (e.g., *"Onboard Maya as a Backend Engineer starting Monday"*).
2. **Automated Graph Generation:** As soon as the AI Planner returns the task DAG, nodes animate onto the canvas in topological order (left-to-right).
3. **Live Node Progress & Phase Details:** Each node card displays:
   - **Title & Tool Badge** (e.g., `Create Email` · `Workspace Tool`).
   - **Live Status & Progress Bar** (`0%` → `100%` while running, or `Paused` for approval).
   - **One-Line Phase Summary** showing what was done during that phase (e.g., *"Created maya@company.com"*).
4. **Animated Directional Edges:**
   - Pending edges are subtle dashed lines.
   - When Phase A completes and triggers Phase B, the connecting edge **animates forward** (flowing dash/pulse) to visually show execution moving to the next box and what state/data passed between them.
5. **Interactive Node Inspector Drawer:** Clicking any node smoothly opens a side panel showing exact inputs, outputs, changes made during that phase, retry history, and (if paused) **Approve / Reject / Edit** buttons.
6. **Failure & Replan Visualization:** If a node fails and triggers recovery, the node highlights in amber/red, shows the retry countdown, and—if replanned—visually branches to the newly generated recovery node(s).

---

## 4. Core Architecture & Data Models

### High-Level Data Flow
1. **User** submits objective → `POST /api/workflows`.
2. **AI Planner** converts objective + available Tool Registry schemas into a validated JSON DAG (detects cycles before saving).
3. **Orchestrator (LangGraph + asyncio)** persists tasks to DB and streams state updates over `GET /api/workflows/{id}/stream` (SSE).
4. **Worker Nodes** execute tools.
   - If `requires_approval == True`: Orchestrator pauses node (`waiting_approval`), logs `APPROVAL_REQUESTED`, and waits for `POST /api/workflows/{id}/tasks/{task_id}/approve`.
   - If transient error: Retry with exponential backoff.
   - If permanent error: Invoke **Replanner** to patch remaining DAG nodes.
5. **Audit Logger** writes an append-only row to `audit_logs` on every plan, execution, retry, replan, and human decision.

### Database Schema (SQLite / PostgreSQL)
- **`workflows`**: `id`, `objective`, `status` (`planning`, `running`, `waiting_approval`, `completed`, `failed`), `created_at`, `updated_at`
- **`tasks`**: `id`, `workflow_id`, `title`, `description`, `tool_name`, `depends_on` (JSON array of task IDs), `status` (`pending`, `running`, `waiting_approval`, `retrying`, `completed`, `failed`), `progress` (`0-100`), `requires_approval` (boolean), `retry_count`, `max_retries`, `input_payload` (JSON), `output_payload` (JSON), `summary` (text), `error_message` (text)
- **`audit_logs`**: `id`, `workflow_id`, `task_id` (nullable), `event_type` (`PLAN_CREATED`, `TASK_STARTED`, `TASK_COMPLETED`, `TASK_FAILED`, `RETRY_SCHEDULED`, `REPLAN_TRIGGERED`, `APPROVAL_REQUESTED`, `APPROVAL_GRANTED`, `APPROVAL_REJECTED`), `actor` (`planner`, `orchestrator`, `tool:<name>`, `human`), `details` (JSON), `created_at`

---

## 5. Recommended Repository Structure

```text
autonomous-workflow-platform/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + CORS + SSE stream endpoint
│   │   ├── config.py            # Free LLM provider config (Groq / Gemini / OpenRouter / Ollama)
│   │   ├── database.py          # SQLAlchemy async engine (SQLite local / Neon Postgres prod)
│   │   ├── models.py            # Workflow, Task, AuditLog ORM models
│   │   ├── schemas.py           # Pydantic schemas for DAG plans & API responses
│   │   ├── planner.py           # LLM objective -> validated JSON DAG + replanner
│   │   ├── orchestrator.py      # LangGraph / asyncio DAG runner, retries, approval pause/resume
│   │   ├── tools/
│   │   │   ├── registry.py      # Tool definitions + requires_approval metadata
│   │   │   └── demo_tools.py    # Mock/real tools (Email, GitHub, Slack, Laptop Order, etc.)
│   │   └── audit.py             # Append-only audit log helper
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── WorkflowGraph.tsx    # @xyflow/react n8n-style live canvas
│   │   │   ├── TaskNode.tsx         # Custom animated node with progress & status
│   │   │   ├── AnimatedEdge.tsx     # Flowing directional edge between phases
│   │   │   ├── NodeInspector.tsx    # Slide-over drawer for phase changes & approvals
│   │   │   └── AuditTimeline.tsx    # Chronological decision & execution log view
│   │   ├── App.tsx                  # Smooth view transitions via motion/react
│   │   └── api.ts                   # REST + SSE client
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── .env.example
```

---

## 6. Phased Build Roadmap

1. **Phase 1 — Foundation & State Store:** Set up FastAPI, SQLAlchemy models (`workflows`, `tasks`, `audit_logs`), `.env.example` for free Groq/Gemini/OpenRouter keys, and basic CRUD endpoints.
2. **Phase 2 — Tool Registry & Demo Scenario:** Implement 4–5 specialized tools (using **Employee Onboarding** as the built-in test case: `create_email`, `setup_github`, `invite_slack` with simulated transient failure, and `order_laptop` with `requires_approval=True`).
3. **Phase 3 — AI Planner & DAG Validator:** Connect the free LLM API to convert a user's objective into a JSON DAG, validate against cycles, and persist tasks + `PLAN_CREATED` audit entry.
4. **Phase 4 — Orchestrator, SSE Streaming & Recovery:** Build the dependency-aware execution engine with real-time SSE progress events, exponential backoff retries, human approval pause/resume, and LLM replanning on failure.
5. **Phase 5 — n8n-Style UI & Free Deployment:** Build the React Flow + Motion frontend with live animated graphs, approval drawers, and audit timeline; package with Docker and deploy to Render/DeployVera + Neon + static frontend hosting.

---

## 7. Instructions for Antigravity IDE

When analyzing this blueprint to start implementation:
1. **Stay strictly aligned** with the 6 challenge requirements in Section 1.
2. **Use only open-source libraries and zero-cost/no-card services** listed in Section 2.
3. **Start with Phase 1** (backend folder structure, database models, `.env.example`, and health/workflow endpoints) and verify it runs locally before moving to Phase 2.
4. **Prioritize the live SSE → React Flow graph contract** so every backend state transition immediately animates the corresponding node and edge in the frontend.
