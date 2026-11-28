"""Explicit small-data experiment; does not bypass the production evaluator."""
import argparse
import csv
import json
from pathlib import Path

from backend.data_pipeline import sha, timestamp
from backend.ml import FEATURE_VERSION, fit, metrics, partition, predict, samples

START = "2026-01-01T00:00:00Z"
VALIDATION = "2026-08-01T00:00:00Z"
TEST = "2026-10-01T00:00:00Z"
# Conservative project policy, not a universal statistical sufficiency theorem.
RECURRENT_MIN_TRAIN = 500


def select(items):
    train = partition(items, START, VALIDATION)
    validation = partition(items, VALIDATION, TEST)
    if len(train) < 100 or len(validation) < 30:
        raise ValueError("Insufficient train/validation samples for this experiment")
    candidates = []
    for leaves, rounds in ((7, 50), (7, 100), (15, 50), (15, 100)):
        model = fit(train, leaves, rounds)
        candidates.append({"leaves": leaves, "rounds": rounds,
                           "validation": metrics(validation, predict(model, validation))})
    return min(candidates, key=lambda c: c["validation"]["mae"]), candidates


def evaluate(snapshot, output):
    import lightgbm
    import numpy
    snapshot, output = Path(snapshot), Path(output)
    report = json.loads((snapshot / "report.json").read_text(encoding="utf-8"))
    if sha((snapshot / "daily.csv").read_bytes()) != report["clean_sha256"]:
        raise ValueError("Clean dataset checksum changed")
    with (snapshot / "daily.csv").open(encoding="utf-8") as file:
        rows = [{**r, **{k: float(r[k]) for k in ("open", "high", "low", "close")}}
                for r in csv.DictReader(file)]
    if not rows or any(a["date"] >= b["date"] for a, b in zip(rows, rows[1:])):
        raise ValueError("Sessions must be unique and sorted")
    output.mkdir(parents=True, exist_ok=False)
    result = {"label": "Backtest thử nghiệm", "live_approved": False,
              "dataset_version": report["dataset_version"], "feature_version": FEATURE_VERSION,
              "timing_assumption": report["timing_evidence"], "unit": "USD/troy oz",
              "runtime": {"lightgbm": lightgbm.__version__, "numpy": numpy.__version__},
              "split": {"train_start": START, "validation_start": VALIDATION, "test_start": TEST},
              "refit": False, "horizons": {}}
    for horizon in (1, 5):
        items = samples(rows, horizon, report["dataset_version"])
        train = partition(items, START, VALIDATION)
        validation = partition(items, VALIDATION, TEST)
        # partition is half-open; include labels available exactly at snapshot as_of.
        test = [s for s in partition(items, TEST, "2027-01-01T00:00:00Z")
                if timestamp(s["label_available_at"]) <= timestamp(report["as_of"])]
        if not test:
            raise ValueError("Empty test set")
        chosen, candidates = select(items)
        frozen = {"chosen": chosen, "candidates": candidates, "train_n": len(train),
                  "validation_n": len(validation), "seed": 17, "refit": False}
        freeze = output / f"{horizon}-selection.json"
        freeze.write_text(json.dumps(frozen, indent=2), encoding="utf-8")
        model = fit(train, chosen["leaves"], chosen["rounds"])
        model_path = output / f"{horizon}-lightgbm.txt"
        model.save_model(str(model_path))
        values = predict(model, test)
        points = [{**{k: v for k, v in s.items() if k != "x"},
                   "Naive": s["anchor"], "LightGBM": p} for s, p in zip(test, values)]
        (output / f"{horizon}-predictions.json").write_text(json.dumps(points, indent=2), encoding="utf-8")
        purged = {name: sum(timestamp(start) <= timestamp(s["issued_at"]) < timestamp(end)
                           <= timestamp(s["label_available_at"]) for s in items)
                  for name, start, end in (("train", START, VALIDATION), ("validation", VALIDATION, TEST))}
        result["horizons"][str(horizon)] = {**frozen, "purged": purged,
            "Naive": metrics(test, [s["anchor"] for s in test]), "LightGBM": metrics(test, values),
            "selection_sha256": sha(freeze.read_bytes()), "model_sha256": sha(model_path.read_bytes()),
            "recurrent": {"status": "deferred_insufficient_samples" if len(train) < RECURRENT_MIN_TRAIN else "eligible",
                          "minimum_train_policy": RECURRENT_MIN_TRAIN, "train_n_before_sequence_warmup": len(train)}}
    (output / "summary.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--snapshot", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()
    print(json.dumps(evaluate(args.snapshot, args.output), ensure_ascii=True, indent=2))
