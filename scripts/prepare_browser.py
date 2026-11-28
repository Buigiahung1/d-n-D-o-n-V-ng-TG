"""Create new, randomly named local browser QA identities; never alter existing users."""
import json
from pathlib import Path
import secrets
from backend.app import HASHER
from backend.db import Audit, User, connect
from backend.settings import Settings

settings = Settings.from_env()
if settings.environment != "local" or not settings.database_url.startswith("sqlite:"):
    raise SystemExit("QA bootstrap is local SQLite only")
suffix = secrets.token_hex(6)
password = secrets.token_urlsafe(24)
_, sessions = connect(settings.database_url)
email = f"qa-admin-{suffix}@example.test"
with sessions.begin() as db:
    user = User(email=email, name="QA Admin", role="admin", password_hash=HASHER.hash(password))
    db.add(user)
    db.flush()
    db.add(Audit(actor="local-qa", action="qa_admin_created", details={"userId": user.id}))
Path(".cache").mkdir(exist_ok=True)
Path(".cache/browser-accounts.json").write_text(json.dumps({"admin": email, "user": f"qa-user-{suffix}@example.test", "password": password}), encoding="utf-8")
print("Fresh QA account created; credentials saved only in ignored .cache.")
