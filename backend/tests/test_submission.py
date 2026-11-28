"""Artifact integration tests deliberately require the submitted trained bundle."""
import copy
from pathlib import Path
import numpy as np
import pytest
from fastapi.testclient import TestClient
from backend.app import create_app
from backend.db import Base
from backend.inference import ResearchInference
from backend.ml import partition
from backend.settings import Settings
from backend.train_submission import START, VAL, TEST, sequence_samples, scaler, choose_weights
from backend.tests.test_api import client, forecast, fund, mutate


@pytest.fixture(scope="module")
def runner():
    return ResearchInference("artifacts/submission")


@pytest.mark.parametrize("horizon", [1, 5])
def test_actual_data_causality_scaler_and_boundary(runner, horizon):
    rows = runner.rows
    items = sequence_samples(rows, horizon, "actual")
    changed = copy.deepcopy(rows)
    anchor_index = next(i for i, r in enumerate(rows) if r["date"] >= "2026-06-01")
    for row in changed[anchor_index + 1:]:
        for key in ("open", "high", "low", "close"):
            row[key] *= 100
    altered = sequence_samples(changed, horizon, "actual")
    original = next(s for s in items if s["anchor_session_date"] == rows[anchor_index]["date"])
    future_changed = next(s for s in altered if s["anchor_session_date"] == rows[anchor_index]["date"])
    assert original["sequence"] == future_changed["sequence"]
    for start, end in ((START, VAL), (VAL, TEST)):
        kept = partition(items, start, end)
        crossing = [s for s in items if start <= s["issued_at"] < end <= s["label_available_at"]]
        assert len(crossing) == horizon
        assert all(s not in kept for s in crossing)
    training = partition(items, START, VAL)
    assert scaler(training) == runner.selections[horizon]["scaler"]
    # Alter every validation/test price, then verify Train-only preprocessing.
    changed = [{**r, "close": r["close"] * (100 if r["date"] >= "2025-01-01" else 1)} for r in rows]
    assert scaler(partition(sequence_samples(changed, horizon, "actual"), START, VAL)) == scaler(training)


@pytest.mark.parametrize("horizon", [1, 5])
def test_saved_model_offline_serving_parity_and_validation_weights(runner, horizon):
    evaluation = runner.evaluations()[0 if horizon == 1 else 1]
    indices = {r["date"]: i for i, r in enumerate(runner.rows)}
    for point in evaluation["points"][::40]:
        values = runner.values_at(indices[point["anchorDate"]], horizon)
        for name, value in values.items():
            assert value == pytest.approx(point["values"][name], abs=0.002)
    items = sequence_samples(runner.rows, horizon, "actual")
    validation = partition(items, VAL, TEST)
    predictions = {name: [] for name in ("LightGBM", "LSTM", "GRU")}
    for sample in validation:
        values = runner.values_at(indices[sample["anchor_session_date"]], horizon)
        for name in predictions:
            predictions[name].append(values[name])
    assert choose_weights(validation, predictions) == runner.selections[horizon]["weights"]
    with pytest.raises(ValueError, match="three"):
        choose_weights(validation, {"LightGBM": predictions["LightGBM"]})


def test_artifact_checksum_rejected(tmp_path, runner):
    import shutil
    target = tmp_path / "bundle"
    shutil.copytree(runner.directory, target)
    (target / "1-GRU.pt").write_bytes(b"changed")
    with pytest.raises(ValueError, match="checksum"):
        ResearchInference(target)


def test_real_api_predictions_tokens_history_and_unavailable(tmp_path, runner):
    app = create_app(Settings(database_url="sqlite:///" + (tmp_path / "real.db").as_posix(), environment="test"), runner)
    Base.metadata.create_all(app.state.engine)
    user, account = client(app)
    fund(app, account["id"], 10)
    expected = runner.prepare({"horizon": 1, "series": "XAU/USD", "modelIds": ["LightGBM"]})
    response = forecast(user)
    assert response.status_code == 200
    result = response.json()
    assert result["points"] == expected["points"] and result["cost"] == 2 and result["research"]
    assert forecast(user).json() == result
    assert user.get("/api/auth/me").json()["balance"] == 8
    group = forecast(user, "three-models-001", ["LightGBM", "LSTM", "GRU"], 5)
    assert group.status_code == 200 and group.json()["cost"] == 6
    assert forecast(user, "unsupported-001", horizon=2).status_code == 503
    assert forecast(user, "insufficient-001", ["LightGBM", "LSTM", "GRU"], 5).status_code == 402
    assert user.get("/api/auth/me").json()["balance"] == 2
    assert len(user.get("/api/predictions").json()) == 2
    stranger, _ = client(app, "stranger@example.test")
    assert stranger.get("/api/predictions/" + result["id"]).status_code == 404
    fund(app, account["id"], 0, "admin")
    admin = forecast(user, "admin-models-001", ["LightGBM", "LSTM", "GRU", "Ensemble"], 5)
    assert admin.status_code == 200 and admin.json()["cost"] == 0
    assert forecast(user, "admin-models-002", ["Ensemble"], 1).status_code == 200
    assert len(user.get("/api/models/evaluation").json()) == 2
    assert len(user.get("/api/gold/history").json()) == len(runner.rows)
    guest = TestClient(app)
    assert forecast(guest, "guest-model-001").status_code == 200
    assert forecast(guest, "guest-model-001").status_code == 200
    assert forecast(guest, "guest-model-002").status_code == 429
    app.state.engine.dispose()
