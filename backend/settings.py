from dataclasses import dataclass
import os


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
    def from_env(cls):
        value = cls(
            database_url=os.getenv("DATABASE_URL", cls.database_url),
            environment=os.getenv("APP_ENV", "local"),
            origins=tuple(x.strip() for x in os.getenv(
                "ALLOWED_ORIGINS", ",".join(cls.origins)).split(",") if x.strip()),
            secure_cookie=os.getenv("COOKIE_SECURE", "false").lower() == "true",
            session_hours=int(os.getenv("SESSION_HOURS", "12")),
            sandbox_secret=os.getenv("SANDBOX_PAYMENT_SECRET", ""),
            sandbox_merchant=os.getenv("SANDBOX_MERCHANT", "lbv-local"),
            serve_frontend=os.getenv("SERVE_FRONTEND", "false").lower() == "true",
            research_bundle=os.getenv("RESEARCH_BUNDLE", ""),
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
        if os.getenv("PAYMENTS_ENABLED", "false").lower() != "false":
            raise ValueError("Payment adapter has not passed the release gate")
        return value
