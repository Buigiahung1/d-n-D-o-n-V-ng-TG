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
