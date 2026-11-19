# API Keys & Secrets Management

This folder (`config/`) is dedicated to storing your local environment variables and API keys safely.

### Security
- `config/.env` is ignored in `.gitignore` so your private API keys and database credentials will never be pushed to GitHub or external repositories.
- `config/.env.example` serves as a clean template.

### How to Configure

1. **Supabase Database Connection**:
   - Get your free connection string from your Supabase Dashboard: **Project Settings** → **Database** → **Connection string (URI)**.
   - Set in `config/.env`:
     ```env
     DATABASE_URL=postgresql+asyncpg://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
     ```
   - If left as `sqlite+aiosqlite:///./workflows.db`, the application will seamlessly run locally on SQLite.

2. **OpenRouter AI Planner (Free Tier)**:
   - Go to [openrouter.ai/keys](https://openrouter.ai/keys) and generate a free API key.
   - Set in `config/.env`:
     ```env
     OPENROUTER_API_KEY=sk-or-v1-...
     ```
   - If no key is provided, the backend includes an **intelligent mock planner** that generates valid DAGs for common scenarios (such as employee onboarding) so you can test end-to-end immediately without an external API error.

3. **Optional Live Integrations**:
   - `GITHUB_ACCESS_TOKEN`: Classic GitHub PAT to create real repositories or issues.
   - `SLACK_WEBHOOK_URL`: Slack Incoming Webhook URL to deliver real notifications to your channel.
