"""Research-only causal LightGBM/Naive evaluation. Does not publish a live model."""
import argparse
from bisect import bisect_left
import calendar
import csv
from datetime import date, timedelta
import hashlib
import json
import math
from pathlib import Path
import statistics

from backend.data_pipeline import timestamp, sha

FEATURE_VERSION = "ohlc-causal-returns-v1"
FEATURE_NAMES = ["ret_1", "ret_2", "ret_5", "ret_10", "ret_20", "range", "body", "mean_5", "mean_20", "vol_20"]
HORIZONS = ("sessions", "week", "month", "quarter", "year")


def features(rows, index):
    """Only prefix <= index. Shared entry point for offline and future API inference."""
    if index < 20:
        raise ValueError("Need 21 available sessions")
    close = rows[index]["close"]
    returns = [rows[i]["close"] / rows[i - 1]["close"] - 1 for i in range(index - 19, index + 1)]
    row = rows[index]
    return [close / rows[index - lag]["close"] - 1 for lag in (1, 2, 5, 10, 20)] + [
        (row["high"] - row["low"]) / close, (close - row["open"]) / close,
        statistics.mean(returns[-5:]), statistics.mean(returns), statistics.pstdev(returns)]


def serving_features(rows, issued_at):
    cutoff = timestamp(issued_at)
    known = [x for x in rows if timestamp(x["available_at"]) <= cutoff]
    return features(known, len(known) - 1)


def add_months(day, months):
    month = day.month - 1 + months
    year, month = day.year + month // 12, month % 12 + 1
    return date(year, month, min(day.day, calendar.monthrange(year, month)[1]))


def samples(rows, horizon, version):
    if isinstance(horizon, int) and (isinstance(horizon, bool) or horizon < 1):
        raise ValueError("Session horizon must be a positive integer")
    days = [date.fromisoformat(x["date"]) for x in rows]
    result = []
    for i in range(20, len(rows)):
        anchor = days[i]
        target = (i + horizon if isinstance(horizon, int) else i + 1 if horizon == "sessions" else bisect_left(days,
            anchor + timedelta(days=7) if horizon == "week" else add_months(anchor, {"month": 1, "quarter": 3, "year": 12}[horizon])))
        if target >= len(rows):
            continue
        # If a prior session arrived late, it was not available when issuing this sample.
        issued_at = rows[i]["available_at"]
        prefix = rows[:i + 1]
        if any(timestamp(x["available_at"]) > timestamp(issued_at) for x in prefix):
            continue
        result.append({"issued_at": issued_at, "anchor_session_date": rows[i]["date"],
                       "target_session_date": rows[target]["date"], "label_available_at": rows[target]["available_at"],
                       "horizon": horizon, "dataset_version": version, "x": features(rows, i),
                       "anchor": rows[i]["close"], "actual": rows[target]["close"]})
    return result


def partition(items, start, end):
    """Purge labels crossing each fold boundary, including long-horizon overlap."""
    lower, upper = timestamp(start), timestamp(end)
    return [s for s in items if lower <= timestamp(s["issued_at"]) < upper
            and timestamp(s["label_available_at"]) < upper
            and timestamp(s["label_available_at"]) > timestamp(s["issued_at"])]


def fit(train, leaves, rounds):
    import lightgbm as lgb
    import numpy as np
    dataset = lgb.Dataset(np.array([s["x"] for s in train]),
                          label=np.array([s["actual"] / s["anchor"] - 1 for s in train]),
                          feature_name=FEATURE_NAMES)
    return lgb.train({"objective": "regression", "num_leaves": leaves, "learning_rate": 0.03,
                      "min_data_in_leaf": 30, "seed": 17, "deterministic": True,
                      "force_col_wise": True, "num_threads": 1, "verbosity": -1}, dataset, num_boost_round=rounds)


def predict(model, items):
    import numpy as np
    returns = model.predict(np.array([s["x"] for s in items]), num_threads=1)
    return [max(0.01, float(s["anchor"] * (1 + value))) for s, value in zip(items, returns)]


def metrics(items, values):
    errors = [p - s["actual"] for s, p in zip(items, values)]
    return {"n": len(errors), "mae": statistics.mean(abs(x) for x in errors),
            "rmse": math.sqrt(statistics.mean(x*x for x in errors)),
            "target_start": items[0]["target_session_date"], "target_end": items[-1]["target_session_date"]}


def select_configuration(items):
    train = partition(items, "2020-01-01T00:00:00Z", "2025-01-01T00:00:00Z")
    validation = partition(items, "2025-01-01T00:00:00Z", "2026-01-01T00:00:00Z")
    if len(train) < 100 or len(validation) < 30:
        return None, {"train_n": len(train), "validation_n": len(validation)}
    candidates = []
    for leaves, rounds in ((7, 50), (7, 100), (15, 50), (15, 100)):
        model = fit(train, leaves, rounds)
        score = metrics(validation, predict(model, validation))
        candidates.append({"leaves": leaves, "rounds": rounds, "validation": score})
    chosen = min(candidates, key=lambda x: x["validation"]["mae"])
    return chosen, {"train_n": len(train), "validation_n": len(validation), "candidates": candidates,
                    "naive_validation": metrics(validation, [s["anchor"] for s in validation])}


def walk_forward(items, chosen):
    """Expanding training folds, purged by label availability at each origin."""
    results = []
    for year in (2022, 2023, 2024):
        boundary = f"{year}-01-01T00:00:00Z"
        end = f"{year + 1}-01-01T00:00:00Z"
        train = partition(items, "2020-01-01T00:00:00Z", boundary)
        holdout = partition(items, boundary, end)
        if len(train) < 100 or len(holdout) < 30:
            results.append({"origin": boundary, "train_n": len(train), "holdout_n": len(holdout), "status": "insufficient"})
            continue
        model = fit(train, chosen["leaves"], chosen["rounds"])
        results.append({"origin": boundary, "train_n": len(train), "LightGBM": metrics(holdout, predict(model, holdout)),
                        "Naive": metrics(holdout, [s["anchor"] for s in holdout])})
    return results


def evaluate(snapshot, output):
    import lightgbm as lgb
    import numpy as np
    snapshot, output = Path(snapshot), Path(output)
    report = json.loads((snapshot / "report.json").read_text(encoding="utf-8"))
    raw = (snapshot / "daily.csv").read_bytes()
    if sha(raw) != report["clean_sha256"]:
        raise ValueError("Clean dataset checksum changed")
    with (snapshot / "daily.csv").open(encoding="utf-8") as file:
        rows = [{**r, **{k: float(r[k]) for k in ("open", "high", "low", "close")}} for r in csv.DictReader(file)]
    if report["missing_years"]:
        raise ValueError("Required 2020..2026 snapshot incomplete")
    if not rows or any(rows[i]["date"] >= rows[i+1]["date"] for i in range(len(rows)-1)):
        raise ValueError("Sessions must be unique and sorted")
    if not report.get("timing_verified"):
        raise ValueError("Verify historical close and label availability before evaluation")
    run = output / report["dataset_version"]
    run.mkdir(parents=True, exist_ok=True)
    aggregate = {"dataset_version": report["dataset_version"], "snapshot_last": report["last"],
                 "feature_version": FEATURE_VERSION, "feature_names": FEATURE_NAMES, "seed": 17,
                 "runtime": {"lightgbm": lgb.__version__, "numpy": np.__version__},
                 "live_approved": False, "models_deferred": ["LSTM", "GRU", "Ensemble"], "horizons": {}}
    for horizon in HORIZONS:
        items = samples(rows, horizon, report["dataset_version"])
        chosen, selection = select_configuration(items)
        if chosen is None:
            aggregate["horizons"][horizon] = {"status": "Chưa đủ dữ liệu kiểm định", **selection}
            continue
        # Retrospective diagnostics with a configuration chosen on 2025; not an
        # independent estimate of tuning performance and never used to retune.
        selection["retrospective_walk_forward"] = walk_forward(items, chosen)
        frozen = {"chosen": chosen, "selection": selection, "feature_version": FEATURE_VERSION,
                  "dataset_version": report["dataset_version"], "horizon": horizon}
        # Persist selection BEFORE scoring the final test; never overwrite a frozen run.
        freeze_path = run / f"{horizon}-selection.json"
        with freeze_path.open("x", encoding="utf-8") as file:
            json.dump(frozen, file, indent=2)
        combined = partition(items, "2020-01-01T00:00:00Z", "2026-01-01T00:00:00Z")
        test = partition(items, "2026-01-01T00:00:00Z", "2027-01-01T00:00:00Z")
        if len(test) < 30:
            aggregate["horizons"][horizon] = {"status": "Chưa đủ dữ liệu kiểm định", "test_n": len(test), **selection}
            continue
        model = fit(combined, chosen["leaves"], chosen["rounds"])
        values = predict(model, test)
        model_path = run / f"{horizon}-lightgbm.txt"
        model.save_model(str(model_path))
        # Effective disjoint windows, rather than treating overlapping forecasts as independent.
        disjoint, last_target = 0, ""
        for sample in test:
            if sample["anchor_session_date"] > last_target:
                disjoint += 1
                last_target = sample["target_session_date"]
        evaluation = {"id": sha((report["dataset_version"] + horizon + FEATURE_VERSION).encode()),
                      "instrument": "XAU/USD", "unit": "USD/troy oz", "horizon": horizon,
                      "testStart": test[0]["target_session_date"], "testEnd": test[-1]["target_session_date"],
                      "datasetVersion": report["dataset_version"], "demonstration": False,
                      "modelVersions": {"LightGBM": FEATURE_VERSION},
                      "points": [{"date": s["target_session_date"], "actual": s["actual"],
                                  "values": {"LightGBM": p, "Naive": s["anchor"]},
                                  **{k: s[k] for k in ("issued_at", "anchor_session_date", "target_session_date", "label_available_at", "horizon", "dataset_version")}}
                                 for s, p in zip(test, values)]}
        (run / f"{horizon}-evaluation.json").write_text(json.dumps(evaluation, indent=2), encoding="utf-8")
        aggregate["horizons"][horizon] = {"status": "research_only", "LightGBM": metrics(test, values),
            "Naive": metrics(test, [s["anchor"] for s in test]), "disjoint_windows": disjoint,
            "overlapping_windows": len(test) - disjoint, "artifact_sha256": sha(model_path.read_bytes()),
            "selection_sha256": sha(freeze_path.read_bytes()), "intervals": "Chưa đủ cơ sở", "signals": "Chưa đủ cơ sở", **selection}
    (run / "summary.json").write_text(json.dumps(aggregate, indent=2), encoding="utf-8")
    return aggregate


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--snapshot", required=True)
    parser.add_argument("--output", default="artifacts/research")
    args = parser.parse_args()
    print(json.dumps(evaluate(args.snapshot, args.output), ensure_ascii=False, indent=2))
