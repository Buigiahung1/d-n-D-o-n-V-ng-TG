"""RMSE-first development walk-forward; independent immutable evaluation bundle."""
import argparse
import copy
import csv
import json
import pickle
from pathlib import Path
import statistics
import numpy as np
import torch
import lightgbm as lgb
from backend.data_pipeline import sha, timestamp
from backend.ml import fit, predict, metrics, partition
from backend.train_submission import (CONFIG, SEED, START, VAL, TEST, Recurrent, inputs,
    scaler, sequence_samples, recurrent_predict, blend, read_rows, prepare_data, source_hash)

POLICY = {"folds": [2022, 2023, 2024, 2025],
          "rank": ["mean_fold_RMSE", "mean_fold_MAE", "negative_mean_RMSE_improvement_vs_Naive"],
          "ensemble": "minimum Validation-2025 RMSE, then MAE; positive weights 0.1 grid", "refit": False}
HORIZONS = tuple(range(1, 8)) + (22, 66)


def development_folds(items):
    # 2022..24 expanding walk-forward inside development Train, final holdout 2025.
    return [(year, partition(items, START, f"{year}-01-01T00:00:00Z"),
             partition(items, f"{year}-01-01T00:00:00Z", f"{year+1}-01-01T00:00:00Z"))
            for year in POLICY["folds"]]


def checkpoints(kind, training, scale):
    torch.manual_seed(SEED)
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    model = Recurrent(kind)
    optimizer = torch.optim.Adam(model.parameters(), lr=CONFIG["learning_rate"])
    x = inputs(training, scale)
    y = torch.tensor([(s["actual"] / s["anchor"] - 1 - scale["target_mean"]) / scale["target_std"] for s in training])
    states = {}
    for epoch in range(1, max(CONFIG["epochs"]) + 1):
        model.train()
        for ids in torch.randperm(len(training)).split(CONFIG["batch_size"]):
            optimizer.zero_grad()
            loss = torch.nn.functional.mse_loss(model(x[ids]), y[ids])
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1)
            optimizer.step()
        if epoch in CONFIG["epochs"]:
            states[epoch] = copy.deepcopy(model.state_dict())
    return states


def rank(scores):
    return (statistics.mean(s["rmse"] for s in scores), statistics.mean(s["mae"] for s in scores),
            -statistics.mean(s["rmse_improvement_pct"] for s in scores))


def select_development(items):
    records = {"LightGBM": {}, "LSTM": {}, "GRU": {}}
    final_models, final_scale, val = {}, None, None
    for year, training, validation in development_folds(items):
        if len(training) < 450 or len(validation) < 30:
            raise ValueError("Insufficient development fold")
        scale = scaler(training)
        baseline = metrics(validation, [s["anchor"] for s in validation])
        for kind in records:
            candidates = {}
            if kind == "LightGBM":
                for leaves, rounds in CONFIG["lgb_grid"]:
                    candidates[f"{leaves}-{rounds}"] = fit(training, leaves, rounds)
            else:
                for epoch, state in checkpoints(kind, training, scale).items():
                    model = Recurrent(kind)
                    model.load_state_dict(state)
                    candidates[str(epoch)] = model
            for key, model in candidates.items():
                values = predict(model, validation) if kind == "LightGBM" else recurrent_predict(model, validation, scale)
                score = metrics(validation, values)
                records[kind].setdefault(key, []).append({"year": year, "train_n": len(training), **score,
                    "naive": baseline, "rmse_improvement_pct": 100 * (1 - score["rmse"] / baseline["rmse"])})
            if year == 2025:
                final_models[kind] = candidates
        if year == 2025:
            final_scale, val = scale, validation
    chosen = {kind: min(candidates, key=lambda key: rank(candidates[key])) for kind, candidates in records.items()}
    models = {kind: final_models[kind][key] for kind, key in chosen.items()}
    return models, final_scale, val, {"chosen": chosen, "fold_scores": records, "policy": POLICY}


def weights_on_validation(validation, predictions):
    if set(predictions) != {"LightGBM", "LSTM", "GRU"}:
        raise ValueError("Three components required")
    candidates = []
    for a in range(1, 9):
        for b in range(1, 10-a):
            weights = dict(zip(("LightGBM", "LSTM", "GRU"), (a/10, b/10, (10-a-b)/10)))
            score = metrics(validation, blend(predictions, weights))
            candidates.append(((score["rmse"], score["mae"]), weights))
    return min(candidates, key=lambda c: c[0])[1]


def export_pkl(path, kind, model, scale, horizon, run_id, weights=None):
    # Trusted local export, including architecture/scaler/version; do not load untrusted pickle.
    payload = {"format": "lbv-v1", "kind": kind, "horizon": horizon, "evaluation_run_id": run_id,
               "config": CONFIG, "scaler": scale, "weights": weights,
               "model": model.model_to_string() if kind == "LightGBM" else
                        {k: v.numpy() for k, v in model.state_dict().items()} if kind in ("LSTM", "GRU") else None}
    path.write_bytes(pickle.dumps(payload, protocol=5))


def load_export(path):
    """Only load locally generated trusted .pkl files after checking the bundle hash."""
    value = pickle.loads(Path(path).read_bytes())
    kind = value["kind"]
    model = lgb.Booster(model_str=value["model"]) if kind == "LightGBM" else None
    if kind in ("LSTM", "GRU"):
        model = Recurrent(kind)
        model.load_state_dict({k: torch.from_numpy(v) for k, v in value["model"].items()})
        model.eval()
    return model, value


def train(output):
    snapshot = prepare_data()
    rows, report = read_rows(snapshot)
    if report["missing_years"]:
        raise ValueError(f"Missing years: {report['missing_years']}")
    output = Path(output)
    signature = {"dataset_version": report["dataset_version"], "code_sha256": source_hash(), "config": CONFIG,
                 "walkforward_sha256": sha(Path(__file__).read_bytes()), "policy": POLICY,
                 "runtime": {"torch": torch.__version__, "numpy": np.__version__, "lightgbm": lgb.__version__}}
    if output.exists():
        result = json.loads((output / "summary.json").read_text(encoding="utf-8"))
        if result["signature"] != signature or any(sha((output / p).read_bytes()) != h for p,h in result["checksums"].items()):
            raise ValueError("Different run: use a new output directory")
        return result
    output.mkdir(parents=True)
    result = {"signature": signature, "label": "Backtest thử nghiệm · hồi cứu 2026 · walk-forward RMSE",
              "research_ready": True, "live_approved": False, "snapshot": str(snapshot),
              "timing_assumption": report["timing_evidence"], "horizons": {}, "checksums": {}}
    (output / "daily.csv").write_bytes((snapshot / "daily.csv").read_bytes())
    # Save selection rule BEFORE any tuning or test evaluation.
    (output / "policy.json").write_text(json.dumps(POLICY, indent=2), encoding="utf-8")
    raw_files = []
    for path in sorted(Path("data/raw").glob("xauusd-daily-*.csv")):
        with path.open(encoding="utf-8-sig") as f:
            raw = list(csv.DictReader(f))
        raw_files.append({"name": path.name, "rows": len(raw), "first": raw[0]["date"], "last": raw[-1]["date"],
                          "non_increasing": sum(a["date"] >= b["date"] for a,b in zip(raw, raw[1:])), "sha256": sha(path.read_bytes())})
    metadata = {"dataset_version": report["dataset_version"], "raw_files": raw_files, "report": report,
                "split": {"Train": "2020–2024", "Validation": "2025", "Test": "2026 (hồi cứu)"}}
    (output / "dataset.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    for horizon in HORIZONS:
        print(f"Training walk-forward {horizon} sessions", flush=True)
        items = sequence_samples(rows, horizon, report["dataset_version"])
        models, scale, validation, selection = select_development(items)
        val_values = {kind: predict(m, validation) if kind == "LightGBM" else recurrent_predict(m, validation, scale) for kind,m in models.items()}
        weights = weights_on_validation(validation, val_values)
        run_id = sha((json.dumps(signature, sort_keys=True) + str(horizon)).encode())[:20]
        training = partition(items, START, VAL)
        frozen = {**selection, "scaler": scale, "weights": weights, "config": CONFIG,
                  "train_n": len(training), "validation_n": len(validation)}
        (output / f"{horizon}-selection.json").write_text(json.dumps(frozen, indent=2), encoding="utf-8")
        for kind, model in models.items():
            if kind == "LightGBM":
                model.save_model(str(output / f"{horizon}-{kind}.txt"))
            else:
                torch.save(model.state_dict(), output / f"{horizon}-{kind}.pt")
            export_pkl(output / f"{horizon}-{kind}.pkl", kind, model, scale, horizon, run_id)
        export_pkl(output / f"{horizon}-Ensemble.pkl", "Ensemble", None, scale, horizon, run_id, weights)
        export_pkl(output / f"{horizon}-Naive.pkl", "Naive", None, None, horizon, run_id)
        testing = [s for s in partition(items, TEST, "2027-01-01T00:00:00Z") if timestamp(s["label_available_at"]) <= timestamp(report["as_of"])]
        values = {kind: predict(m, testing) if kind == "LightGBM" else recurrent_predict(m, testing, scale) for kind,m in models.items()}
        values["Ensemble"] = blend(values, weights)
        values["Naive"] = [s["anchor"] for s in testing]
        scores = {kind: metrics(testing, value) for kind,value in values.items()}
        for kind, score in scores.items():
            score.update({"delta_mae": score["mae"] - scores["Naive"]["mae"], "delta_rmse": score["rmse"] - scores["Naive"]["rmse"],
                          "rmse_improvement_pct": 100*(1-score["rmse"]/scores["Naive"]["rmse"])})
        evaluation = {"id": run_id, "evaluation_run_id": run_id, "instrument": "XAU/USD", "unit": "USD/troy oz",
                      "horizon": f"{horizon} phiên", "testStart": testing[0]["target_session_date"], "testEnd": testing[-1]["target_session_date"],
                      "datasetVersion": report["dataset_version"], "demonstration": False, "research": True, "label": result["label"],
                      "modelVersions": {kind: run_id for kind in values if kind != "Naive"},
                      "points": [{"date": s["target_session_date"], "actual": s["actual"], "anchorDate": s["anchor_session_date"],
                                  "issuedAt": s["issued_at"], "labelAvailableAt": s["label_available_at"],
                                  "values": {kind: float(v[i]) for kind,v in values.items()}} for i,s in enumerate(testing)]}
        (output / f"{horizon}-evaluation.json").write_text(json.dumps(evaluation, ensure_ascii=False), encoding="utf-8")
        result["horizons"][str(horizon)] = {"status": "research_ready", "evaluation_run_id": run_id, "train_n": len(training),
             "validation_n": len(validation), "metrics": scores, "weights": weights, "selected": selection["chosen"],
             "purged": {"train": horizon, "validation": horizon}}
    result["checksums"] = {p.name: sha(p.read_bytes()) for p in output.iterdir()}
    (output / "summary.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="artifacts/walkforward-v1")
    args = parser.parse_args()
    result = train(args.output)
    print(json.dumps(result["horizons"], ensure_ascii=True, indent=2))
