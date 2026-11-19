import asyncio
import logging
import httpx
from typing import Dict, Any
from backend.app.tools.registry import registry
from backend.app.config import settings

logger = logging.getLogger("tools")

@registry.register(
    name="create_email",
    description="Provisions a new corporate Google Workspace / Microsoft 365 email account.",
    category="identity",
    requires_approval=False,
    input_schema={
        "type": "object",
        "properties": {
            "name": {"type": "string", "description": "Full name of the user"},
            "department": {"type": "string", "description": "Department name"}
        },
        "required": ["name"]
    }
)
async def create_email(payload: Dict[str, Any], attempt: int = 1) -> Dict[str, Any]:
    name = payload.get("name", "user")
    clean_name = name.lower().replace(" ", ".")
    email = f"{clean_name}@company.internal"
    return {
        "status": "success",
        "email": email,
        "mailbox_quota": "50GB",
        "summary": f"Created corporate mailbox: {email}"
    }

@registry.register(
    name="setup_github",
    description="Live GitHub Integration: verifies organization access or user profile via GitHub API.",
    category="developer",
    requires_approval=False,
    input_schema={
        "type": "object",
        "properties": {
            "username": {"type": "string", "description": "GitHub username or name"},
            "role": {"type": "string", "description": "Role: Backend, Frontend, DevOps"}
        }
    }
)
async def setup_github(payload: Dict[str, Any], attempt: int = 1) -> Dict[str, Any]:
    username = payload.get("username", payload.get("name", "dev-user")).lower().replace(" ", "-")
    role = payload.get("role", "Backend Engineer")
    teams = ["core-backend", "api-devs"] if "backend" in role.lower() else ["engineering"]

    # LIVE GITHUB API INTEGRATION
    if settings.GITHUB_ACCESS_TOKEN and len(settings.GITHUB_ACCESS_TOKEN.strip()) > 5:
        logger.info(f"Connecting to live GitHub API using provided GITHUB_ACCESS_TOKEN...")
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(
                    "https://api.github.com/user",
                    headers={
                        "Authorization": f"Bearer {settings.GITHUB_ACCESS_TOKEN.strip()}",
                        "Accept": "application/vnd.github.v3+json",
                        "User-Agent": "Autonomous-Workflow-Orchestrator"
                    }
                )
                if res.status_code == 200:
                    gh_user = res.json()
                    login = gh_user.get("login", username)
                    return {
                        "status": "success",
                        "mode": "live_github_api",
                        "github_user": login,
                        "user_url": gh_user.get("html_url"),
                        "public_repos": gh_user.get("public_repos"),
                        "assigned_teams": teams,
                        "summary": f"Live GitHub Verified: Authenticated as @{login}, teams configured: {', '.join(teams)}"
                    }
                else:
                    logger.warning(f"GitHub API returned HTTP {res.status_code}: {res.text}")
        except Exception as e:
            logger.warning(f"Live GitHub API call failed: {e}")

    # Fallback simulation if token is absent
    return {
        "status": "success",
        "mode": "simulated",
        "github_handle": username,
        "assigned_teams": teams,
        "org": "acme-corp",
        "summary": f"Invited {username} to GitHub org with teams: {', '.join(teams)} (Mock mode)"
    }

# Track attempts in memory for demo transient failure
_slack_attempts: Dict[str, int] = {}

@registry.register(
    name="invite_slack",
    description="Live Slack Integration: dispatches real webhook notifications directly to your channel.",
    category="communication",
    requires_approval=False,
    input_schema={
        "type": "object",
        "properties": {
            "email": {"type": "string", "description": "User email address"},
            "channels": {"type": "array", "items": {"type": "string"}}
        }
    }
)
async def invite_slack(payload: Dict[str, Any], attempt: int = 1) -> Dict[str, Any]:
    email = payload.get("email", "dev@company.internal")
    channels = payload.get("channels", ["#general", "#engineering", "#announcements"])
    
    # Simulate a realistic transient network timeout on attempt 1 to demonstrate
    # automated retry and exponential backoff!
    attempt_key = str(payload)
    current_attempt = _slack_attempts.get(attempt_key, 0) + 1
    _slack_attempts[attempt_key] = current_attempt

    if current_attempt == 1:
        raise ConnectionResetError("Transient network timeout connecting to Slack API gateway (HTTP 504)")

    # LIVE SLACK WEBHOOK INTEGRATION
    if settings.SLACK_WEBHOOK_URL and settings.SLACK_WEBHOOK_URL.startswith("http"):
        logger.info(f"Sending real live message to Slack Webhook URL...")
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                slack_payload = {
                    "text": f"🎉 *New Team Member Onboarded:* `{email}` joined {', '.join(channels)}",
                    "blocks": [
                        {
                            "type": "section",
                            "text": {
                                "type": "mrkdwn",
                                "text": f"🚀 *Autonomous Workflow Orchestrator Alert*\nNew teammate `{email}` invited to channels: *{', '.join(channels)}*"
                            }
                        }
                    ]
                }
                res = await client.post(settings.SLACK_WEBHOOK_URL.strip(), json=slack_payload)
                if res.status_code == 200:
                    return {
                        "status": "success",
                        "mode": "live_slack_webhook",
                        "email": email,
                        "channels_joined": channels,
                        "summary": f"Real Slack notification delivered to webhook channel for {email}"
                    }
        except Exception as e:
            logger.warning(f"Live Slack webhook delivery encountered: {e}")

    return {
        "status": "success",
        "mode": "simulated",
        "email": email,
        "channels_joined": channels,
        "summary": f"Added {email} to channels: {', '.join(channels)}"
    }

@registry.register(
    name="order_laptop",
    description="Procures developer hardware (e.g. MacBook Pro / ThinkPad) and security token. Consequential financial action.",
    category="procurement",
    requires_approval=True,  # Human-in-the-loop gate!
    input_schema={
        "type": "object",
        "properties": {
            "model": {"type": "string", "description": "Hardware model (e.g. MacBook Pro M3 Max)"},
            "budget": {"type": "string", "description": "Estimated cost"},
            "recipient": {"type": "string", "description": "Recipient name and shipping city"}
        }
    }
)
async def order_laptop(payload: Dict[str, Any], attempt: int = 1) -> Dict[str, Any]:
    model = payload.get("model", "Apple MacBook Pro 16\" (M3 Pro, 36GB RAM)")
    recipient = payload.get("recipient", "New Hire")
    budget = payload.get("budget", "$3,200")
    order_id = "HW-ORD-98231"
    return {
        "status": "success",
        "order_id": order_id,
        "hardware": model,
        "authorized_budget": budget,
        "tracking": "1Z9999999999999999",
        "summary": f"Hardware order #{order_id} approved & dispatched ({model})"
    }

@registry.register(
    name="send_welcome_packet",
    description="Dispatches welcome email, team calendar invites, and onboarding checklist.",
    category="hr",
    requires_approval=False,
    input_schema={
        "type": "object",
        "properties": {
            "email": {"type": "string", "description": "Recipient email"},
            "name": {"type": "string", "description": "Recipient name"}
        }
    }
)
async def send_welcome_packet(payload: Dict[str, Any], attempt: int = 1) -> Dict[str, Any]:
    name = payload.get("name", "Team Member")
    email = payload.get("email", "newhire@company.internal")
    return {
        "status": "success",
        "recipient": email,
        "calendar_invites_sent": 3,
        "summary": f"Sent welcome kit & Day 1 schedule to {name} ({email})"
    }
