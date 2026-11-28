# Autonomous AI-Based Workflow Orchestration Platform

An enterprise-grade, 100% open-source and free-tier autonomous workflow orchestration platform featuring an **n8n-style interactive Directed Acyclic Graph (DAG) canvas**, real-time state streaming (SSE), human-in-the-loop (HITL) governance, exponential backoff retries, and dynamic replanning.

---

## 🗂️ Project Structure

As requested, each layer of the platform is strictly separated:

```text
Autonomous-AI-Based-Workflow-Orchestration-Platform/
├── config/                     # Dedicated folder for secrets, environment & API keys
│   ├── .env                    # Active local environment (ignored by Git)
│   ├── .env.example            # Configuration template
│   └── keys_readme.md          # Guide on how to get free Supabase & OpenRouter keys
├── requirements/               # Dedicated folder for package dependencies
│   └── backend.txt             # Python requirements (FastAPI, SQLAlchemy, Pydantic, etc.)
├── backend/                    # Orchestration Engine & REST/SSE API
│   └── app/
│       ├── main.py             # FastAPI app, endpoints, and SSE stream
│       ├── config.py           # Settings loader for config/.env
│       ├── database.py         # SQLAlchemy async engine (Supabase Postgres & SQLite)
│       ├── models.py           # Workflow, Task, and AuditLog ORM models
│       ├── schemas.py          # Pydantic v2 schemas
│       ├── planner.py          # OpenRouter LLM planner & Kahn's DAG cycle validator
│       ├── orchestrator.py     # Async DAG engine, Start/Stop toggle, retries, HITL gates
│       ├── audit.py            # Immutable append-only audit logger
│       └── tools/
│           ├── registry.py     # Extensible tool catalog & schema provider
│           └── demo_tools.py   # Onboarding tools (Email, GitHub, Slack, Laptop Order)
└── frontend/                   # Modern React Flow Visual Canvas Dashboard
    ├── src/
    │   ├── components/
    │   │   ├── WorkflowGraph.tsx # n8n-style @xyflow/react canvas with Dagre auto-layout
    │   │   ├── TaskNode.tsx      # Custom animated node with live progress & badges
    │   │   ├── AnimatedEdge.tsx  # Flowing directional SVG pulses between phases
    │   │   ├── NodeInspector.tsx # Slide-over drawer for task inspection & HITL actions
    │   │   └── AuditTimeline.tsx # Chronological immutable audit history
    │   ├── App.tsx               # Top objective prompt, Start/Stop toggle, view switching
    │   ├── api.ts                # REST & Server-Sent Events client
    │   └── types.ts              # Full TypeScript type definitions
    ├── package.json
    └── vite.config.ts
```

---

## 🚀 Quickstart Guide

### 1. Start the Backend API

You can launch the backend with our one-click runner script:

```bash
./run_backend.sh
```

Or manually:

```bash
./.venv/bin/python3 -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8002 --reload
```

The API will be live at:
- **Health check**: `http://localhost:8002/api/health`
- **Interactive Swagger Docs**: `http://localhost:8002/docs`

### 2. Start the Frontend Visual Canvas

In a separate terminal:

```bash
cd frontend
npm run dev
```

Open your browser at **`http://localhost:5173`**.

---

## 🔑 Adding Free API Keys (Optional)

The platform comes with a **built-in smart planner and mock tools** so it runs right away without any keys needed!

To enable live LLM planning or cloud databases (all 100% free with no credit card required):
1. **OpenRouter**: Open `config/.env` and paste your key from [openrouter.ai/keys](https://openrouter.ai/keys) into `OPENROUTER_API_KEY`.
2. **Supabase**: Paste your Supabase URI connection string into `DATABASE_URL`.
3. **Slack / GitHub**: Add your `SLACK_WEBHOOK_URL` or `GITHUB_ACCESS_TOKEN` for real live integrations.

