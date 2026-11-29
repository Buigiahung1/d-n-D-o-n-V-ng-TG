"""Local research inference from a checksummed, portable training bundle."""
import csv
from datetime import date, datetime, timedelta, timezone
import json
from pathlib import Path
from fastapi import HTTPException
import lightgbm as lgb
import torch
from backend.data_pipeline import sha, timestamp
from backend.ml import features, predict
from backend.train_submission import CONFIG, Recurrent, blend, recurrent_predict, sequence, source_hash

MODELS = ("LightGBM", "LSTM", "GRU", "Ensemble")


class ResearchInference:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.summary = json.loads((self.directory / "summary.json").read_text(encoding="utf-8"))
        if self.summary["signature"]["code_sha256"] != source_hash() or self.summary["signature"]["config"] != CONFIG:
            raise ValueError("Training code/config differs from bundle")
        for name, checksum in self.summary["checksums"].items():
            path = (self.directory / name).resolve()
            if not path.is_relative_to(self.directory.resolve()) or sha(path.read_bytes()) != checksum:
                raise ValueError("Artifact checksum mismatch")
        with (self.directory / "daily.csv").open(encoding="utf-8") as file:
            self.rows = [{**r, **{k: float(r[k]) for k in ("open", "high", "low", "close")}} for r in csv.DictReader(file)]
        self.loaded, self.selections = {}, {}
        torch.set_num_threads(1)
        self.horizons = sorted(
            int(path.stem.split("-")[0])
            for path in self.directory.glob("*-selection.json")
            if path.stem.split("-")[0].isdigit()
        )
        for horizon in self.horizons:
            self.selections[horizon] = json.loads((self.directory / f"{horizon}-selection.json").read_text(encoding="utf-8"))
            models = {"LightGBM": lgb.Booster(model_file=str(self.directory / f"{horizon}-LightGBM.txt"))}
            for kind in ("LSTM", "GRU"):
                models[kind] = Recurrent(kind)
                models[kind].load_state_dict(torch.load(self.directory / f"{horizon}-{kind}.pt", map_location="cpu", weights_only=True))
                models[kind].eval()
            self.loaded[horizon] = models

    def catalog(self):
        return [{"id": name, "version": self.summary["signature"]["dataset_version"][:12], "active": True,
                 "horizon": max(self.horizons), "supportedSessions": self.horizons, "supportedHorizons": ["sessions"], "instruments": ["XAU/USD"],
                 "research": True, "description": "Model đã train · thử nghiệm hồi cứu, chưa vượt Naive; chỉ 1/5 phiên.",
                 "availability": {str(h): {"ready": True} for h in self.horizons} | {
                                  **{h: {"ready": False, "reason": "Chưa có artifact/kiểm định riêng"} for h in ("month", "quarter", "year")}},
                 "mae": None, "rmse": None, "mape": None, "r2": None} for name in MODELS]

    def evaluations(self):
        return [json.loads((self.directory / f"{h}-evaluation.json").read_text(encoding="utf-8")) for h in self.horizons]

    def history(self):
        return self.rows

    def dataset(self):
        path = self.directory / "dataset.json"
        return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"dataset_version": self.summary["signature"]["dataset_version"], "raw_files": [], "split": {"Train": "2020–2024", "Validation": "2025", "Test": "2026 (hồi cứu)"}}

    def latest_close(self):
        known = [r for r in self.rows if timestamp(r["available_at"]) <= datetime.now(timezone.utc)]
        if not known:
            raise HTTPException(503, "DATASET_NOT_READY")
        return {**known[-1], "source": "CSV XAU/USD cùng nguồn do người dùng cung cấp", "timing_verified": False,
                "dataset_version": self.summary["signature"]["dataset_version"]}

    def values_at(self, index, horizon):
        row = self.rows[index]
        if any(timestamp(r["available_at"]) > timestamp(row["available_at"]) for r in self.rows[:index + 1]):
            raise ValueError("Unavailable historical feature")
        item = {"x": features(self.rows, index), "sequence": sequence(self.rows, index), "anchor": row["close"]}
        models, selected = self.loaded[horizon], self.selections[horizon]
        values = {"LightGBM": predict(models["LightGBM"], [item]),
                  **{kind: recurrent_predict(models[kind], [item], selected["scaler"]) for kind in ("LSTM", "GRU")}}
        values["Ensemble"] = blend(values, selected["weights"])
        return {kind: p[0] for kind, p in values.items()}

    def prepare(self, options):
        horizon = options["horizon"]
        if options.get("requested_horizon", "sessions") != "sessions" or horizon not in self.loaded or options["series"] != "XAU/USD":
            raise HTTPException(503, "MODEL_NOT_READY")
        if any(name not in MODELS for name in options["modelIds"]):
            raise HTTPException(503, "MODEL_NOT_READY")
        row = self.rows[-1]
        if timestamp(row["available_at"]) > datetime.now(timezone.utc):
            raise HTTPException(503, "DATASET_NOT_READY")
        steps = set(range(1, horizon + 1)) if all(h in self.loaded for h in range(1, horizon + 1)) else {horizon}
        target = date.fromisoformat(row["date"])
        points = []
        rmse_by_date = {}
        for step in range(1, horizon + 1):
            target += timedelta(days=1)
            while target.weekday() > 4:
                target += timedelta(days=1)
            if step in steps:
                values = self.values_at(len(self.rows) - 1, step)
                iso = target.isoformat()
                points.append({"date": iso, "values": {name: values[name] for name in options["modelIds"]}})
                metrics_map = self.summary.get("horizons", {}).get(str(step), {}).get("metrics", {})
                step_rmse = {
                    name: float(metrics_map[name]["rmse"])
                    for name in options["modelIds"]
                    if name in metrics_map and isinstance(metrics_map[name].get("rmse"), (int, float))
                }
                if step_rmse:
                    rmse_by_date[iso] = step_rmse
        return {"modelIds": options["modelIds"], "horizon": horizon, "requestedHorizon": "sessions",
                "versions": {name: self.summary["horizons"][str(horizon)]["evaluation_run_id"] for name in options["modelIds"]},
                "evaluation_run_id": self.summary["horizons"][str(horizon)]["evaluation_run_id"],
                "lastClose": row["close"], "lastDate": row["date"], "anchorAsOf": row["available_at"],
                "anchorKind": "close", "instrument": "XAU/USD", "pointOnly": len(points) == 1, "research": True,
                "label": "Dự báo thử nghiệm từ snapshot · không phải báo giá trực tiếp",
                "calendarAssumption": "Ngày đích ước tính theo thứ Hai–thứ Sáu; chưa xác minh lịch nghỉ của nguồn",
                "targetDate": points[-1]["date"], "issuedAt": datetime.now(timezone.utc).isoformat(),
                "rmseByDate": rmse_by_date,
                "bandLabel": "Dải tham khảo ±1×RMSE từ backtest 2026",
                "points": points}
