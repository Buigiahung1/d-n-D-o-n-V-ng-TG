import csv
from datetime import date, datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path

import pytest

from backend.data_pipeline import clean
from backend.ml import features, serving_features, samples, partition, select_configuration, fit, predict


def manifest(tmp_path, rows, **extra):
    path = tmp_path / "raw.csv"
    path.write_text("date,open,high,low,close\n" + "\n".join(rows) + "\n", encoding="utf-8")
    value = {"instrument": "XAU/USD", "unit": "USD/troy oz", "source": "test fixture; NOT real market data",
             "license_evidence": "generated test fixture", "timing_evidence": "explicit synthetic test times",
             "timezone": "UTC", "close_time": "20:00:00", "publication_lag_minutes": 60,
             "timing_verified": False, "files": [{"path": "raw.csv", "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}], **extra}
    target = tmp_path / "manifest.json"
    target.write_text(json.dumps(value), encoding="utf-8")
    return target


def test_cleaner_quarantines_duplicates_invalid_and_future_without_filling(tmp_path):
    path = manifest(tmp_path, [
        "2026-01-02,100,103,99,102", "2026-01-02,100,103,99,102", # exact
        "2026-01-05,100,103,99,102", "2026-01-05,100,104,99,103", # conflict
        "2026-01-06,100,90,99,102", "not-date,100,103,99,102",
        "2026-01-07,NaN,103,99,102", "2026-01-08,100,150,99,140", # retained anomaly
        "2026-01-09,140,150,139,145", # unclosed at cutoff
    ])
    report, folder = clean(path, tmp_path / "clean", "2026-01-09T19:00:00Z")
    assert report["rows_before"] == 9 and report["rows_after"] == 2
    assert report["rejected_counts"] == {"identical_duplicate": 1, "conflicting_date": 2,
        "invalid_ohlc": 1, "malformed_row": 1, "nonpositive_or_nonfinite_price": 1, "future_or_unclosed_session": 1}
    assert report["weekday_gaps_not_verified_holidays"] == ["2026-01-05", "2026-01-06", "2026-01-07"]
    assert len(report["anomalies"]) == 1
    assert report["live_approved"] is False
    assert (folder / "daily.csv").exists()
    with pytest.raises(FileExistsError):
        clean(path, tmp_path / "clean", "2026-01-09T19:00:00Z")
    report2, _ = clean(path, tmp_path / "replay", "2026-01-09T19:00:00Z")
    assert report2 == report


def test_manifest_hash_and_availability(tmp_path):
    path = manifest(tmp_path, ["2026-01-02,100,103,99,102"])
    report, _ = clean(path, tmp_path / "clean", "2026-01-02T20:30:00Z")
    assert report["rows_after"] == 0
    assert report["rejected_counts"] == {"not_yet_available": 1}
    (tmp_path / "raw.csv").write_text("changed", encoding="utf-8")
    with pytest.raises(ValueError, match="checksum"):
        clean(path, tmp_path / "clean", "2026-01-03T00:00:00Z")


def fixture_rows(start=date(2020, 1, 1), end=date(2026, 11, 27)):
    """Synthetic rows only for invariants; never a claimed evaluation dataset."""
    result, cursor = [], start
    while cursor <= end:
        if cursor.weekday() < 5:
            value = 1000 + len(result) * 0.2 + (len(result) % 11)
            result.append({"date": cursor.isoformat(), "open": value - 1, "close": value,
                           "low": value - 2, "high": value + 2,
                           "available_at": cursor.isoformat() + "T21:00:00Z"})
        cursor += timedelta(days=1)
    return result


def test_future_mutation_or_deletion_does_not_change_features():
    rows = fixture_rows()
    expected = features(rows, 50)
    altered = [dict(row) for row in rows]
    for row in altered[51:]:
        row["close"] = 1e9
    assert features(altered, 50) == expected
    assert features(rows[:51], 50) == expected
    assert serving_features(rows, rows[50]["available_at"]) == expected


@pytest.mark.parametrize("horizon", ["sessions", "week", "month", "quarter", "year"])
def test_boundary_labels_purged_for_all_horizons(horizon):
    items = samples(fixture_rows(), horizon, "synthetic-test")
    selected = partition(items, "2020-01-01T00:00:00Z", "2025-01-01T00:00:00Z")
    assert selected
    assert all(s["label_available_at"] < "2025-01-01T00:00:00Z" for s in selected)
    crossing = [s for s in items if s["issued_at"] < "2025-01-01T00:00:00Z" <= s["label_available_at"]]
    assert crossing
    assert all(s not in selected for s in crossing)


def test_test_values_do_not_change_selected_configuration():
    rows = fixture_rows()
    items = samples(rows, "sessions", "synthetic-test")
    chosen, details = select_configuration(items)
    changed = [{**row, "close": row["close"] * (10 if row["date"] >= "2026-01-01" else 1)} for row in rows]
    chosen2, details2 = select_configuration(samples(changed, "sessions", "synthetic-test"))
    assert chosen == chosen2 and details == details2


def test_same_features_and_predictions_after_model_roundtrip(tmp_path):
    import lightgbm as lgb
    import numpy as np
    rows = fixture_rows()
    items = samples(rows, "sessions", "synthetic-test")
    model = fit(items[:100], 7, 10)
    sample = items[101]
    online = serving_features(rows, sample["issued_at"])
    assert online == sample["x"]
    path = tmp_path / "test-model.txt"
    model.save_model(str(path))
    reloaded = lgb.Booster(model_file=str(path))
    value = float(reloaded.predict(np.array([online]), num_threads=1)[0])
    assert predict(model, [sample])[0] == pytest.approx(sample["anchor"] * (1 + value))
