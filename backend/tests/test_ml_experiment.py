from datetime import date
import pytest

from backend.ml import features, serving_features, samples, partition
from backend.ml_experiment import START, VALIDATION, TEST, select
from backend.tests.test_data_ml import fixture_rows


@pytest.mark.parametrize("horizon", [1, 5])
def test_future_prices_cannot_change_forecast_features(horizon):
    rows = fixture_rows(start=date(2026, 1, 1))
    sample = samples(rows, horizon, "fixture")[60]
    index = next(i for i, r in enumerate(rows) if r["date"] == sample["anchor_session_date"])
    altered = [dict(r) for r in rows]
    for row in altered[index + 1:]:
        for key in ("open", "high", "low", "close"):
            row[key] *= 100
    assert features(altered, index) == sample["x"]
    assert serving_features(altered, sample["issued_at"]) == sample["x"]
    assert features(rows[:index + 1], index) == sample["x"]
    assert sample["target_session_date"] == rows[index + horizon]["date"]


@pytest.mark.parametrize("horizon", [1, 5])
@pytest.mark.parametrize("start,end", [(START, VALIDATION), (VALIDATION, TEST)])
def test_labels_crossing_experimental_boundary_are_purged(horizon, start, end):
    items = samples(fixture_rows(start=date(2026, 1, 1)), horizon, "fixture")
    crossing = [s for s in items if start <= s["issued_at"] < end <= s["label_available_at"]]
    kept = partition(items, start, end)
    assert len(crossing) == horizon
    assert kept and all(s["label_available_at"] < end for s in kept)
    assert all(s not in kept for s in crossing)
    # Equality at the cutoff must also be excluded.
    exact = {**kept[-1], "label_available_at": end}
    assert partition([exact], start, end) == []


@pytest.mark.parametrize("horizon", [1, 5])
def test_test_prices_do_not_change_validation_selection(horizon):
    rows = fixture_rows(start=date(2026, 1, 1))
    changed = [{**r, "close": r["close"] * (100 if r["date"] >= "2026-10-01" else 1)} for r in rows]
    assert select(samples(rows, horizon, "fixture")) == select(samples(changed, horizon, "fixture"))
