from dataclasses import dataclass
import os
from pathlib import Path

DEFAULT_ENV_FILE = Path(__file__).resolve().parent / ".env"


def _read_env_file(path: Path) -> dict[str, str]:
    """Parse key=value pairs from a local .env file without mutating os.environ."""
    if not path.is_file():
        return {}
    values: dict[str, str] = {}
    for raw in path.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].lstrip()
        key, sep, val = line.partition("=")
        key = key.strip()
        if not sep or not key:
            continue
        val = val.strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"'):
            val = val[1:-1]
        values[key] = val
    return values


@dataclass(frozen=True)
class Settings:
    database_url: str = "sqlite:///./backend/local.db"
    environment: str = "local"
    origins: tuple[str, ...] = ("http://localhost:8443", "http://localhost:3000")
    secure_cookie: bool = False
    session_hours: int = 12
    sandbox_secret: str = ""
    sandbox_merchant: str = "lbv-local"
    serve_frontend: bool = False
    research_bundle: str = ""

    @classmethod
    def from_env(cls, env_file: Path | None = None):
        explicit_env = os.getenv("APP_ENV", "local")
        should_read_dotenv = env_file is not None or (
            explicit_env == "local" and "PYTEST_CURRENT_TEST" not in os.environ
        )
        file_values = _read_env_file(env_file or DEFAULT_ENV_FILE) if should_read_dotenv else {}
        env = {**file_values, **os.environ}
        value = cls(
            database_url=env.get("DATABASE_URL", cls.database_url),
            environment=env.get("APP_ENV", "local"),
            origins=tuple(x.strip() for x in env.get(
                "ALLOWED_ORIGINS", ",".join(cls.origins)).split(",") if x.strip()),
            secure_cookie=env.get("COOKIE_SECURE", "false").lower() == "true",
            session_hours=int(env.get("SESSION_HOURS", "12")),
            sandbox_secret=env.get("SANDBOX_PAYMENT_SECRET", ""),
            sandbox_merchant=env.get("SANDBOX_MERCHANT", "lbv-local"),
            serve_frontend=env.get("SERVE_FRONTEND", "false").lower() == "true",
            research_bundle=env.get("RESEARCH_BUNDLE", ""),
        )
        if not 1 <= value.session_hours <= 24:
            raise ValueError("SESSION_HOURS must be 1..24")
        if value.environment not in {"local", "test", "staging", "production"}:
            raise ValueError("Unknown APP_ENV")
        if not value.origins or "*" in value.origins:
            raise ValueError("Explicit origins required")
        if value.environment in {"staging", "production"}:
            if value.research_bundle:
                raise ValueError("Research bundle is local/test only")
            if not value.secure_cookie or not value.database_url.startswith("mysql+pymysql://"):
                raise ValueError("Staging/production require MySQL and secure cookies")
            if any(not x.startswith("https://") for x in value.origins):
                raise ValueError("HTTPS origins required")
        if value.sandbox_secret and (len(value.sandbox_secret) < 32 or value.environment == "production"):
            raise ValueError("Local simulator requires a 32+ character secret and cannot run in production")
        # A provider-specific verified adapter is intentionally not installed yet.
        if env.get("PAYMENTS_ENABLED", "false").lower() != "false":
            raise ValueError("Payment adapter has not passed the release gate")
        return value
