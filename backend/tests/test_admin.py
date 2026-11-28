from sqlalchemy import select
from backend.db import Audit, Ledger, User
from backend.tests.test_api import setup, client, fund, mutate


def test_admin_cannot_disable_self_and_user_cannot_mutate(setup):
    app, _ = setup
    a, admin = client(app)
    b, user = client(app, "second@example.test")
    fund(app, admin["id"], 0, "admin")
    assert mutate(a, "PATCH", "/admin/users/" + admin["id"], {"locked": True}).status_code == 409
    assert mutate(a, "PATCH", "/admin/users/" + admin["id"], {"role": "user"}).status_code == 409
    assert mutate(b, "PATCH", "/admin/users/" + admin["id"], {"locked": True}).status_code == 403
    assert mutate(a, "PATCH", "/admin/users/" + user["id"], {"locked": True}).status_code == 200
    assert b.get("/api/auth/me").status_code == 401
    with app.state.sessions() as db:
        assert db.scalar(select(Audit).where(Audit.action == "admin_user_updated")) is not None


def test_adjustment_is_authorized_audited_atomic_and_idempotent(setup):
    app, _ = setup
    a, admin = client(app)
    b, user = client(app, "second@example.test")
    fund(app, admin["id"], 0, "admin")
    path = "/admin/users/" + user["id"] + "/tokens"
    body = {"delta": 4, "reason": "Local test credit"}
    assert mutate(b, "POST", path, body, "adjust-test-001").status_code == 403
    first = mutate(a, "POST", path, body, "adjust-test-001")
    assert first.status_code == 200
    assert mutate(a, "POST", path, body, "adjust-test-001").json() == first.json()
    assert mutate(a, "POST", path, {**body, "delta": 6}, "adjust-test-001").status_code == 409
    assert mutate(a, "POST", path, {**body, "delta": -5}, "adjust-test-002").status_code == 402
    assert b.get("/api/auth/me").json()["balance"] == 4
    with app.state.sessions() as db:
        assert len(list(db.scalars(select(Ledger)))) == 1
        assert db.scalar(select(Audit).where(Audit.action == "admin_token_adjustment")) is not None


def test_admin_soft_delete_revokes_session_and_preserves_audit(setup):
    app, _ = setup
    a, admin = client(app)
    b, user = client(app, "delete-target@example.test")
    fund(app, admin["id"], 0, "admin")

    response = mutate(a, "DELETE", "/admin/users/" + user["id"], {})
    assert response.status_code == 204
    assert b.get("/api/auth/me").status_code == 401
    assert all(item["id"] != user["id"] for item in a.get("/api/admin/users").json())
    with app.state.sessions() as db:
        target = db.get(User, user["id"])
        assert target.deleted is True and target.locked is True
        assert db.scalar(select(Audit).where(Audit.action == "admin_user_deleted")) is not None


def test_admin_cannot_delete_last_active_admin(setup):
    app, _ = setup
    a, admin = client(app)
    b, second = client(app, "second-admin@example.test")
    fund(app, admin["id"], 0, "admin")
    fund(app, second["id"], 0, "admin")

    assert mutate(a, "DELETE", "/admin/users/" + second["id"], {}).status_code == 204
    assert mutate(a, "DELETE", "/admin/users/" + admin["id"], {}).status_code == 409
