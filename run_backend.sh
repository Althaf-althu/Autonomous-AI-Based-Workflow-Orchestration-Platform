#!/usr/bin/env bash
# Automatically clears lingering processes and starts Uvicorn with the virtualenv
cd "$(dirname "$0")"

# Clean up any zombie uvicorn process from previous crashed runs
pkill -f "backend.app.main:app" 2>/dev/null || true
sleep 0.5

./.venv/bin/python3 -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8002 --reload
