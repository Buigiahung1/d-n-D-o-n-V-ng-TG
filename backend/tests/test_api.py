from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta, timezone
import hashlib
import hmac
import json
import threading

from fastapi import HTTPException
from fastapi.testclient import TestClient
import pytest
from sqlalchemy import select, func

from backend.app import create_app
from backend.db import Base, Ledger, Order, Prediction, Session, User, now
from backend.settings import Settings

ORIGIN = "http://localhost:8443"
SECRET = "test-only-not-a-deployed-secret-" * 2
PASSWORD = "Testing-Only-Password-2026"


class ControlledInference:
    """Test double proves wallet transactions, never evidence of real model quality."""
    barrier = None
    fail = False

    def catalog(self):
        return []

    def prepare(self, data):
        if self.fail:
            raise HTTPException(503)
        if self.barrier:
            self.barrier.wait(timeout=10)
        return {"modelIds": data["modelIds"], "horizon": data["horizon"], "lastClose": 2000,
                "lastDate": "2026-11-25", "points": [], "versions": {}, "instrument": "XAU/USD"}


@pytest.fixture
def setup(tmp_path):
    runner = ControlledInference()
    app = create_app(Settings(database_url="sqlite:///" + (tmp_path / "test.db").as_posix(),
                              environment="test", sandbox_secret=SECRET), runner)
    Base.metadata.create_all(app.state.engine)
    yield app, runner
    app.state.engine.dispose()


def client(app, email="user@example.test"):
    browser = TestClient(app)
    response = mutate(browser, "POST", "/auth/register", {"email": email, "name": "Test", "password": PASSWORD})
    assert response.status_code == 201, response.text
    return browser, response.json()


def mutate(browser, method, path, body, key=None):
    token = browser.get("/api/auth/csrf").json()["csrfToken"]
    return browser.request(method, "/api" + path, json=body,
        headers={"Origin": ORIGIN, "X-CSRF-Token": token, **({"Idempotency-Key": key} if key else {})})


def forecast(browser, key="predict-test-001", ids=None, horizon=1):
    return mutate(browser, "POST", "/predict", {"modelIds": ids or ["LightGBM"],
                  "horizon": horizon, "series": "XAU/USD"}, key)


def fund(app, user_id, amount=4, role="user"):
    with app.state.sessions.begin() as db:
        user = db.get(User, user_id)
        user.balance, user.role = amount, role


def notification(browser, order, status="paid", amount=None, receipt="receipt-test-001", bad_signature=False, merchant="lbv-local", timestamp=None):
    raw = json.dumps({"provider": "local-simulator", "merchant": merchant, "orderId": order["id"],
                      "amount": amount or order["amount"], "status": status, "transactionId": receipt,
                      "timestamp": timestamp or int(now().replace(tzinfo=timezone.utc).timestamp())}).encode()
    signature = hmac.new(SECRET.encode(), raw, hashlib.sha256).hexdigest()
    return browser.post("/api/billing/sandbox-notification", content=raw,
                         headers={"Content-Type": "application/json", "X-Sandbox-Signature": "bad" if bad_signature else signature})


def test_auth_session_csrf_revocation_and_hash(setup):
    app, _ = setup
    guest = TestClient(app)
    guest_state = guest.get("/api/auth/session")
    assert guest_state.status_code == 200 and guest_state.json() == {"authenticated": False, "account": None}
    assert guest.get("/api/auth/me").status_code == 401

    a, user = client(app)
    assert user["balance"] == 0 and user["role"] == "user"
    assert a.get("/api/auth/session").json() == {"authenticated": True, "account": user}
    assert a.get("/api/auth/me").status_code == 200
    assert a.patch("/api/auth/me", json={"name": "Intruder"}).status_code == 403
    assert mutate(a, "PATCH", "/auth/me", {"name": "Updated"}).json()["name"] == "Updated"
    assert mutate(a, "PATCH", "/auth/me", {"name": "Changed", "role": "admin"}).status_code == 422
    with app.state.sessions() as db:
        assert db.get(User, user["id"]).password_hash.startswith("$argon2id$")
        assert PASSWORD not in db.get(User, user["id"]).password_hash
    b = TestClient(app)
    assert mutate(b, "POST", "/auth/login", {"email": user["email"], "password": PASSWORD}).status_code == 200
    assert mutate(a, "POST", "/auth/change-password", {"currentPassword": PASSWORD,
                  "password": "New-Testing-Password-2026"}).status_code == 204
    assert a.get("/api/auth/me").status_code == b.get("/api/auth/me").status_code == 401
    assert mutate(b, "POST", "/auth/login", {"email": user["email"], "password": PASSWORD}).status_code == 401


def test_login_limit_and_safe_validation(setup):
    app, _ = setup
    a, user = client(app)
    for _ in range(9):
        assert mutate(a, "POST", "/auth/login", {"email": user["email"], "password": "Wrong-Password-999"}).status_code == 401
    assert mutate(a, "POST", "/auth/login", {"email": user["email"], "password": PASSWORD}).status_code == 429
    bad = mutate(a, "POST", "/auth/register", {"email": "bad", "password": PASSWORD, "name": "X"})
    assert bad.status_code == 422 and PASSWORD not in bad.text and "traceId" in bad.json()


def test_isolation_and_admin(setup):
    app, _ = setup
    a, user = client(app)
    b, other = client(app, "other@example.test")
    fund(app, user["id"])
    p = forecast(a).json()
    order = mutate(a, "POST", "/billing/orders", {"amount": 20000, "method": "bank"}, "topup-test-001").json()
    assert b.get("/api/predictions/" + p["id"]).status_code == 404
    assert b.get("/api/billing/orders/" + order["id"]).status_code == 404
    assert b.get("/api/predict/status/predict-test-001").json()["status"] == "not_found"
    assert b.get("/api/predictions").json() == []
    assert b.get("/api/billing/transactions").json() == []
    assert b.get("/api/admin/users").status_code == 403
    fund(app, user["id"], 0, "admin")
    assert a.get("/api/admin/users").status_code == 200
    assert a.get("/api/admin/audit").status_code == 200
    assert TestClient(app).get("/api/admin/users").status_code == 401


def test_idempotency_binding_and_cost(setup):
    app, _ = setup
    a, user = client(app)
    fund(app, user["id"], 8)
    first = forecast(a)
    assert first.status_code == 200 and first.json()["cost"] == 2
    assert forecast(a).json() == first.json()
    assert forecast(a, ids=["GRU"]).status_code == 409
    assert forecast(a, "three-model-test", ids=["LightGBM", "GRU", "LSTM"]).json()["cost"] == 6
    assert a.get("/api/auth/me").json()["balance"] == 0
    assert forecast(a, "insufficient-test").status_code == 402
    assert len(a.get("/api/predictions").json()) == 2
    fund(app, user["id"], 14)
    assert forecast(a, "ensemble-single-test", ids=["Ensemble"]).json()["cost"] == 5
    assert forecast(a, "ensemble-combo-test", ids=["LightGBM", "GRU", "Ensemble"]).json()["cost"] == 9
    assert a.get("/api/auth/me").json()["balance"] == 0


@pytest.mark.parametrize("same_key", [True, False])
def test_concurrent_predictions_do_not_double_spend(setup, same_key):
    app, runner = setup
    a, user = client(app)
    fund(app, user["id"], 2)
    token = a.get("/api/auth/csrf").json()["csrfToken"]
    cookies = dict(a.cookies)
    runner.barrier = threading.Barrier(2)

    def run(index):
        with TestClient(app, cookies=cookies) as b:
            return b.post("/api/predict", json={"modelIds": ["LightGBM"], "horizon": 1, "series": "XAU/USD"},
                headers={"Origin": ORIGIN, "X-CSRF-Token": token,
                         "Idempotency-Key": "concurrent-key-" + ("same" if same_key else str(index))})
    with ThreadPoolExecutor(2) as pool:
        responses = list(pool.map(run, range(2)))
    assert sorted(x.status_code for x in responses) == ([200, 200] if same_key else [200, 402])
    if same_key:
        assert responses[0].json()["id"] == responses[1].json()["id"]
    assert a.get("/api/auth/me").json()["balance"] == 0
    with app.state.sessions() as db:
        assert db.scalar(select(func.count()).select_from(Prediction)) == 1
        assert db.scalar(select(func.count()).select_from(Ledger)) == 1


def test_error_no_debit_admin_free_and_guest_quota(setup):
    app, runner = setup
    a, user = client(app)
    fund(app, user["id"], 4)
    runner.fail = True
    assert forecast(a).status_code == 503
    assert a.get("/api/auth/me").json()["balance"] == 4
    runner.fail = False
    fund(app, user["id"], 0, "admin")
    for key in ("admin-free-001", "admin-free-002"):
        assert forecast(a, key, ids=["LightGBM", "LSTM", "GRU", "Ensemble"]).json()["cost"] == 0
    assert a.get("/api/billing/transactions").json() == []
    guest = TestClient(app)
    assert forecast(guest, "guest-trial-001").status_code == 200
    assert forecast(guest, "guest-trial-001").status_code == 200
    assert forecast(guest, "guest-trial-002").status_code == 429
    assert forecast(TestClient(app), "guest-reset-cookies").status_code == 429
    assert guest.get("/api/predictions").status_code == 401


@pytest.mark.parametrize("amount,tokens", [(20000, 4), (100000, 20)])
def test_signed_simulator_credit_and_duplicate_callbacks(setup, amount, tokens):
    app, _ = setup
    a, user = client(app)
    order = mutate(a, "POST", "/billing/orders", {"amount": amount, "method": "momo"}, "order-sandbox-001").json()
    assert order["tokens"] == tokens
    assert mutate(a, "POST", "/billing/orders", {"amount": amount, "method": "momo"}, "order-sandbox-001").json() == order
    assert notification(a, order, bad_signature=True).status_code == 403
    assert notification(a, order, amount=amount+5000).status_code == 409
    assert notification(a, order, merchant="wrong").status_code == 403
    assert notification(a, order, timestamp=1).status_code == 403
    assert a.get("/api/auth/me").json()["balance"] == 0
    with ThreadPoolExecutor(2) as pool:
        statuses = list(pool.map(lambda _: notification(TestClient(app), order).status_code, range(2)))
    assert statuses == [200, 200]
    assert notification(a, order).status_code == 200
    assert a.get("/api/billing/orders/" + order["id"]).json()["status"] == "paid"
    assert a.get("/api/auth/me").json()["balance"] == tokens
    assert len(a.get("/api/billing/transactions").json()) == 1


@pytest.mark.parametrize("status", ["failed", "cancelled", "expired"])
def test_unsuccessful_or_late_payments_never_credit(setup, status):
    app, _ = setup
    a, user = client(app)
    order = mutate(a, "POST", "/billing/orders", {"amount": 20000, "method": "bank"}, "order-negative-001").json()
    if status == "expired":
        with app.state.sessions.begin() as db:
            db.get(Order, order["id"]).created_at = now() - timedelta(hours=1)
    assert notification(a, order, status="paid" if status == "expired" else status).json()["status"] == status
    assert a.get("/api/auth/me").json()["balance"] == 0
    assert a.get("/api/billing/transactions").json() == []


def test_default_runtime_is_not_a_mock_or_payment_provider(tmp_path):
    app = create_app(Settings(database_url="sqlite:///" + (tmp_path / "default.db").as_posix()))
    Base.metadata.create_all(app.state.engine)
    a, user = client(app)
    fund(app, user["id"])
    assert forecast(a).status_code == 503
    assert all(not model["active"] for model in a.get("/api/models").json())
    assert a.get("/api/models/evaluation").json() == []
    assert a.get("/api/gold/history").status_code == 503
    assert mutate(a, "POST", "/billing/orders", {"amount": 20000, "method": "bank"}, "order-disabled-001").status_code == 503
    assert a.get("/api/auth/me").json()["balance"] == 4
    app.state.engine.dispose()


@pytest.mark.parametrize("amount", [19999, 20001, 20000.5, -20000, 10000001])
def test_topup_input_validation(setup, amount):
    app, _ = setup
    a, _ = client(app)
    assert mutate(a, "POST", "/billing/orders", {"amount": amount, "method": "bank"}, "invalid-order-001").status_code == 422
