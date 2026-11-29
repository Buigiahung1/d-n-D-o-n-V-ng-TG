from pathlib import Path
from alembic import command
from alembic.config import Config
import pytest
from sqlalchemy import inspect

from backend.db import connect
from backend.settings import Settings


def test_migration_upgrade_check_downgrade_isolated_database(tmp_path, monkeypatch):
    url = "sqlite:///" + (tmp_path / "migration.db").as_posix()
    monkeypatch.setenv("DATABASE_URL", url)
    monkeypatch.setenv("APP_ENV", "test")
    config = Config(str(Path("backend/alembic.ini")))
    command.upgrade(config, "head")
    command.check(config)
    engine, _ = connect(url)
    assert {"users", "sessions", "idempotency", "ledger", "audit", "orders", "predictions"}.issubset(inspect(engine).get_table_names())
    engine.dispose()
    command.downgrade(config, "base")
    command.upgrade(config, "head")


def test_production_settings_reject_unsafe_defaults(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("DATABASE_URL", "sqlite:///test.db")
    with pytest.raises(ValueError, match="MySQL"):
        Settings.from_env()
    monkeypatch.setenv("DATABASE_URL", "mysql+pymysql://example:example@localhost/example")
    monkeypatch.setenv("COOKIE_SECURE", "true")
    with pytest.raises(ValueError, match="HTTPS"):
        Settings.from_env()
    monkeypatch.setenv("ALLOWED_ORIGINS", "https://staging.example.test")
    assert Settings.from_env().environment == "production"
    monkeypatch.setenv("PAYMENTS_ENABLED", "true")
    with pytest.raises(ValueError, match="Payment adapter"):
        Settings.from_env()


def test_simulator_not_permitted_in_production(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("DATABASE_URL", "mysql+pymysql://example:example@localhost/example")
    monkeypatch.setenv("COOKIE_SECURE", "true")
    monkeypatch.setenv("ALLOWED_ORIGINS", "https://app.example.test")
    monkeypatch.setenv("SANDBOX_PAYMENT_SECRET", "test-only-" * 8)
    with pytest.raises(ValueError, match="cannot run in production"):
        Settings.from_env()


def test_local_dotenv_file_loaded_with_os_env_precedence(tmp_path, monkeypatch):
    env_path = tmp_path / ".env"
    env_path.write_text(
        "\ufeff# local config\n"
        "APP_ENV=local\n"
        "SERVE_FRONTEND=true\n"
        "RESEARCH_BUNDLE=artifacts/walkforward-v2\n"
        'ALLOWED_ORIGINS="http://127.0.0.1:8010,http://localhost:8010"\n'
        "DATABASE_URL=mysql+pymysql://u:p#1@127.0.0.1:3306/db\n",
        encoding="utf-8",
    )
    monkeypatch.delenv("SERVE_FRONTEND", raising=False)
    monkeypatch.delenv("RESEARCH_BUNDLE", raising=False)
    monkeypatch.delenv("ALLOWED_ORIGINS", raising=False)
    monkeypatch.setenv("DATABASE_URL", "sqlite:///./override.db")

    loaded = Settings.from_env(env_file=env_path)
    assert loaded.serve_frontend is True
    assert loaded.research_bundle == "artifacts/walkforward-v2"
    assert loaded.origins == ("http://127.0.0.1:8010", "http://localhost:8010")
    assert loaded.database_url == "sqlite:///./override.db"

    monkeypatch.delenv("DATABASE_URL", raising=False)
    from_file_db = Settings.from_env(env_file=env_path)
    assert from_file_db.database_url == "mysql+pymysql://u:p#1@127.0.0.1:3306/db"
