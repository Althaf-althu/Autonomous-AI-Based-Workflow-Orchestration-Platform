#!/usr/bin/env bash
# Automatically uses the virtual environment python, preventing conda conflicts
cd "$(dirname "$0")"
./.venv/bin/python3 -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8002 --reload
