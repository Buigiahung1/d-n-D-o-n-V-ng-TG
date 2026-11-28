"""Reproducible retrospective research bundle; no live-market certification."""
import argparse
import copy
import csv
import json
from pathlib import Path

import lightgbm as lgb
import numpy as np
import torch
from torch import nn

from backend.data_pipeline import clean, sha, timestamp
from backend.ml import features, fit, metrics, partition, predict, samples

START, VAL, TEST = "2020-01-01T00:00:00Z", "2025-01-01T00:00:00Z", "2026-01-01T00:00:00Z"
LENGTH = 10
SEED = 17
CONFIG = {"sequence_length": LENGTH, "hidden": 16, "epochs": [20, 40, 60],
          "learning_rate": 0.003, "batch_size": 64, "seed": SEED,
          "lgb_grid": [[7, 50], [7, 100], [15, 50], [15, 100]], "refit": False}


def read_rows(snapshot):
    snapshot = Path(snapshot)
    report = json.loads((snapshot / "report.json").read_text(encoding="utf-8"))
    if sha((snapshot / "daily.csv").read_bytes()) != report["clean_sha256"]:
        raise ValueError("Dataset checksum mismatch")
    with (snapshot / "daily.csv").open(encoding="utf-8") as file:
        rows = [{**r, **{k: float(r[k]) for k in ("open", "high", "low", "close")}} for r in csv.DictReader(file)]
    if not rows or any(a["date"] >= b["date"] for a, b in zip(rows, rows[1:])):
        raise ValueError("Unique sorted sessions required")
    return rows, report


def sequence(rows, index):
    return [features(rows, i) for i in range(index - LENGTH + 1, index + 1)]


def sequence_samples(rows, horizon, version):
    indices = {r["date"]: i for i, r in enumerate(rows)}
    result = []
    for item in samples(rows, horizon, version):
        i = indices[item["anchor_session_date"]]
        if i >= 20 + LENGTH - 1:
            result.append({**item, "sequence": sequence(rows, i)})
    return result


def scaler(train):
    x = np.asarray([s["sequence"] for s in train], dtype=np.float32)
    y = np.asarray([s["actual"] / s["anchor"] - 1 for s in train], dtype=np.float32)
    if not np.isfinite(x).all() or not np.isfinite(y).all():
        raise ValueError("Missing/nonfinite input; no imputation is used")
    return {"mean": x.mean(axis=(0, 1)).tolist(), "std": np.maximum(x.std(axis=(0, 1)), 1e-8).tolist(),
            "target_mean": float(y.mean()), "target_std": max(float(y.std()), 1e-8)}


class Recurrent(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.rnn = (nn.LSTM if kind == "LSTM" else nn.GRU)(10, CONFIG["hidden"], batch_first=True)
        self.head = nn.Linear(CONFIG["hidden"], 1)

    def forward(self, x):
        return self.head(self.rnn(x)[0][:, -1]).squeeze(-1)


def inputs(items, scale):
    values = np.asarray([s["sequence"] for s in items], dtype=np.float32)
    return torch.tensor((values - np.asarray(scale["mean"])) / np.asarray(scale["std"]), dtype=torch.float32)


def recurrent_predict(model, items, scale):
    model.eval()
    with torch.no_grad():
        returns = model(inputs(items, scale)).numpy() * scale["target_std"] + scale["target_mean"]
    return [max(0.01, float(s["anchor"] * (1 + p))) for s, p in zip(items, returns)]


def train_recurrent(kind, train, validation, scale):
    torch.manual_seed(SEED)
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    model = Recurrent(kind)
    optimizer = torch.optim.Adam(model.parameters(), lr=CONFIG["learning_rate"])
    x = inputs(train, scale)
    y = torch.tensor([(s["actual"] / s["anchor"] - 1 - scale["target_mean"]) / scale["target_std"] for s in train])
    best, candidates = None, []
    for epoch in range(1, max(CONFIG["epochs"]) + 1):
        model.train()
        # Shuffle only within the already purged Train partition.
        order = torch.randperm(len(train))
        for ids in order.split(CONFIG["batch_size"]):
            optimizer.zero_grad()
            loss = nn.functional.mse_loss(model(x[ids]), y[ids])
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1)
            optimizer.step()
        if epoch in CONFIG["epochs"]:
            score = metrics(validation, recurrent_predict(model, validation, scale))
            candidates.append({"epoch": epoch, **score})
            if best is None or score["mae"] < best[0]:
                best = (score["mae"], copy.deepcopy(model.state_dict()), epoch)
    model.load_state_dict(best[1])
    return model, {"epoch": best[2], "candidates": candidates}


def choose_weights(validation, predictions):
    names = ["LightGBM", "LSTM", "GRU"]
    if set(predictions) != set(names):
        raise ValueError("All three component models required")
    candidates = []
    # Nonzero convex weights, fixed 0.1 grid; no Test values accepted here.
    for a in range(1, 9):
        for b in range(1, 10 - a):
            weights = dict(zip(names, [a / 10, b / 10, (10 - a - b) / 10]))
            values = blend(predictions, weights)
            candidates.append((metrics(validation, values)["mae"], weights))
    return min(candidates, key=lambda x: x[0])[1]


def blend(predictions, weights):
    return np.sum([np.asarray(predictions[name]) * weight for name, weight in weights.items()], axis=0).tolist()


def source_hash():
    return sha(b"".join(Path(p).read_bytes() for p in ("backend/train_submission.py", "backend/ml.py", "backend/data_pipeline.py")))


def train(snapshot, output):
    rows, report = read_rows(snapshot)
    if report["missing_years"]:
        raise ValueError("Need all years 2020..2026")
    output = Path(output)
    signature = {"dataset_version": report["dataset_version"], "code_sha256": source_hash(), "config": CONFIG,
                 "runtime": {"torch": torch.__version__, "numpy": np.__version__, "lightgbm": lgb.__version__}}
    if output.exists():
        prior = json.loads((output / "summary.json").read_text(encoding="utf-8"))
        if prior["signature"] != signature or any(sha((output / name).read_bytes()) != checksum for name, checksum in prior["checksums"].items()):
            raise ValueError("Existing run differs; use a new output directory")
        return prior
    output.mkdir(parents=True)
    result = {"signature": signature, "label": "Backtest thử nghiệm · đánh giá hồi cứu 2026",
              "live_approved": False, "research_ready": True, "snapshot": str(Path(snapshot).resolve()),
              "timing_assumption": report["timing_evidence"], "horizons": {}, "checksums": {}}
    # Copy clean snapshot into bundle for portable inference; raw remains untouched.
    (output / "daily.csv").write_bytes((Path(snapshot) / "daily.csv").read_bytes())
    for horizon in (1, 5):
        items = sequence_samples(rows, horizon, report["dataset_version"])
        training = partition(items, START, VAL)
        validation = partition(items, VAL, TEST)
        testing = [s for s in partition(items, TEST, "2027-01-01T00:00:00Z") if timestamp(s["label_available_at"]) <= timestamp(report["as_of"])]
        if len(training) < 500 or min(len(validation), len(testing)) < 30:
            raise ValueError("Insufficient common samples")
        scale = scaler(training)
        candidates = []
        for leaves, rounds in CONFIG["lgb_grid"]:
            model = fit(training, leaves, rounds)
            candidates.append({"leaves": leaves, "rounds": rounds, "mae": metrics(validation, predict(model, validation))["mae"]})
        chosen = min(candidates, key=lambda c: c["mae"])
        models = {"LightGBM": fit(training, chosen["leaves"], chosen["rounds"])}
        selections = {"LightGBM": {"chosen": chosen, "candidates": candidates}}
        val_predictions = {"LightGBM": predict(models["LightGBM"], validation)}
        for kind in ("LSTM", "GRU"):
            models[kind], selections[kind] = train_recurrent(kind, training, validation, scale)
            val_predictions[kind] = recurrent_predict(models[kind], validation, scale)
            torch.save(models[kind].state_dict(), output / f"{horizon}-{kind}.pt")
        weights = choose_weights(validation, val_predictions)
        frozen = {"models": selections, "scaler": scale, "weights": weights, "config": CONFIG,
                  "train_n": len(training), "validation_n": len(validation)}
        (output / f"{horizon}-selection.json").write_text(json.dumps(frozen, indent=2), encoding="utf-8")
        models["LightGBM"].save_model(str(output / f"{horizon}-LightGBM.txt"))
        # All model parameters, preprocessing and ensemble weights persisted before Test scoring.
        values = {"LightGBM": predict(models["LightGBM"], testing),
                  **{kind: recurrent_predict(models[kind], testing, scale) for kind in ("LSTM", "GRU")}}
        values["Ensemble"] = blend(values, weights)
        values["Naive"] = [s["anchor"] for s in testing]
        run_id = sha((json.dumps(signature, sort_keys=True) + str(horizon)).encode())[:20]
        evaluation = {"id": run_id, "evaluation_run_id": run_id, "instrument": "XAU/USD", "unit": "USD/troy oz",
                      "horizon": f"{horizon} phiên", "testStart": testing[0]["target_session_date"], "testEnd": testing[-1]["target_session_date"],
                      "datasetVersion": report["dataset_version"], "demonstration": False, "research": True, "label": result["label"],
                      "modelVersions": {name: run_id for name in values if name != "Naive"},
                      "points": [{"date": s["target_session_date"], "actual": s["actual"], "anchorDate": s["anchor_session_date"],
                                  "issuedAt": s["issued_at"], "labelAvailableAt": s["label_available_at"],
                                  "values": {name: float(v[i]) for name, v in values.items()}} for i, s in enumerate(testing)]}
        (output / f"{horizon}-evaluation.json").write_text(json.dumps(evaluation, ensure_ascii=False), encoding="utf-8")
        result["horizons"][str(horizon)] = {"status": "research_ready", "evaluation_run_id": run_id,
            "train_n": len(training), "validation_n": len(validation), "weights": weights,
            "metrics": {name: metrics(testing, v) for name, v in values.items()},
            "purged": {name: sum(timestamp(start) <= timestamp(s["issued_at"]) < timestamp(end) <= timestamp(s["label_available_at"]) for s in items)
                       for name, start, end in (("train", START, VAL), ("validation", VAL, TEST))}}
    for path in output.iterdir():
        result["checksums"][path.name] = sha(path.read_bytes())
    (output / "summary.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


def prepare_data():
    paths = sorted(Path("data/raw").glob("xauusd-daily-*.csv"))
    if not paths:
        raise ValueError("No raw CSV")
    manifest = {"instrument": "XAU/USD", "unit": "USD/troy oz", "source": "User-provided annual XAU/USD CSV files; source history unverified",
                "license_evidence": "User requested local research; redistribution rights not established",
                "timing_evidence": "Assumption: Close at 20:00 UTC, OHLC available 21:00 UTC same session date; source timing unverified",
                "timezone": "UTC", "close_time": "20:00:00", "publication_lag_minutes": 60, "timing_verified": False,
                "files": [{"path": p.relative_to("data").as_posix(), "sha256": sha(p.read_bytes())} for p in paths]}
    path = Path("data/manifest-submission.json")
    encoded = json.dumps(manifest, indent=2)
    # Reuse existing clean snapshot only when manifest, as-of and checksum match.
    for existing in Path("data/clean").glob("*/manifest.json"):
        if json.loads(existing.read_text(encoding="utf-8")) == manifest:
            rows, report = read_rows(existing.parent)
            if report["as_of"] == "2026-11-28T00:00:00+00:00":
                return existing.parent
    path.write_text(encoded, encoding="utf-8")
    _, snapshot = clean(path, "data/clean", "2026-11-28T00:00:00Z")
    return snapshot


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="artifacts/submission")
    args = parser.parse_args()
    result = train(prepare_data(), args.output)
    print(json.dumps({"label": result["label"], "horizons": result["horizons"]}, ensure_ascii=True, indent=2))
