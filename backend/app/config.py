from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

# Locate the root config/.env file
BASE_DIR = Path(__file__).resolve().parent.parent.parent
CONFIG_ENV_PATH = BASE_DIR / "config" / ".env"

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./workflows.db"

    # OpenRouter LLM Settings
    OPENROUTER_API_KEY: Optional[str] = None
    OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1"
    OPENROUTER_MODEL: str = "meta-llama/llama-3.3-70b-instruct:free"

    # Optional Live Integrations
    GITHUB_ACCESS_TOKEN: Optional[str] = None
    SLACK_WEBHOOK_URL: Optional[str] = None

    # Server & Execution
    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8005
    FRONTEND_URL: str = "http://localhost:5173"
    STEP_EXECUTION_DELAY: float = 1.2

    model_config = SettingsConfigDict(
        env_file=str(CONFIG_ENV_PATH) if CONFIG_ENV_PATH.exists() else None,
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
