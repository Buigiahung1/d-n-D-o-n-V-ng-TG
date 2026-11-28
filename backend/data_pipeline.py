"""Immutable daily OHLC cleaner. Standard library only; never downloads data."""
import argparse
from collections import Counter, defaultdict
import csv
from datetime import date, datetime, time, timedelta, timezone
import hashlib
import io
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

CLEANER_VERSION = "daily-ohlc-v1"


def sha(data):
    return hashlib.sha256(data).hexdigest()


def timestamp(value):
    result = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if result.tzinfo is None:
        raise ValueError("Timezone-aware timestamp required")
    return result.astimezone(timezone.utc)


def clean(manifest_path, output, as_of):
    manifest_path, output = Path(manifest_path), Path(output)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest["instrument"] != "XAU/USD" or manifest["unit"] != "USD/troy oz":
        raise ValueError("Only daily spot XAU/USD USD/troy oz is supported")
    for name in ("source", "license_evidence", "timing_evidence"):
        if not manifest.get(name) or "REPLACE" in manifest[name]:
            raise ValueError("Supply source, permitted-use evidence and timing assumptions")
    zone = ZoneInfo(manifest["timezone"])
    close_time = time.fromisoformat(manifest["close_time"])
    lag = manifest["publication_lag_minutes"]
    if not isinstance(lag, int) or lag < 0:
        raise ValueError("Nonnegative publication lag required")
    cutoff = timestamp(as_of)
    groups, rejected, sources = defaultdict(list), [], []
    total = 0
    if not manifest.get("files"):
        raise ValueError("No input files")
    for entry in manifest["files"]:
        path = (manifest_path.parent / entry["path"]).resolve()
        if not path.is_relative_to(manifest_path.parent.resolve()):
            raise ValueError("Raw path must stay within the data directory")
        raw = path.read_bytes()
        checksum = sha(raw)
        if checksum != entry["sha256"]:
            raise ValueError(f"Raw checksum mismatch: {path.name}")
        reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
        if reader.fieldnames != ["date", "open", "high", "low", "close"]:
            raise ValueError(f"Unexpected schema: {path.name}")
        sources.append({"file": entry["path"], "sha256": checksum})
        for line, row in enumerate(reader, 2):
            total += 1
            try:
                day = date.fromisoformat(row["date"])
                if day.isoformat() != row["date"]:
                    raise ValueError("non_iso_date")
                values = [float(row[x]) for x in ("open", "high", "low", "close")]
                o, h, l, c = values
                if not all(math.isfinite(x) and x > 0 for x in values):
                    raise ValueError("nonpositive_or_nonfinite_price")
                if not l <= min(o, c) <= max(o, c) <= h:
                    raise ValueError("invalid_ohlc")
                explicit = manifest.get("session_times", {}).get(day.isoformat())
                closed = (timestamp(explicit["closed_at"]) if explicit else
                          datetime.combine(day, close_time, zone).astimezone(timezone.utc))
                available = (timestamp(explicit["available_at"]) if explicit else
                             closed + timedelta(minutes=lag))
                if available < closed:
                    raise ValueError("availability_before_close")
                if closed > cutoff:
                    raise ValueError("future_or_unclosed_session")
                if available > cutoff:
                    raise ValueError("not_yet_available")
                normalized = {"date": day.isoformat(), "open": o, "high": h, "low": l,
                              "close": c, "closed_at": closed.isoformat(), "available_at": available.isoformat()}
                groups[day].append((normalized, entry["path"], line))
            except (ValueError, TypeError, KeyError, OverflowError) as exc:
                reason = str(exc) if str(exc) in {"non_iso_date", "nonpositive_or_nonfinite_price", "invalid_ohlc",
                    "availability_before_close", "future_or_unclosed_session", "not_yet_available"} else "malformed_row"
                rejected.append({"file": entry["path"], "line": line, "reason": reason})
    accepted = []
    for day, group in sorted(groups.items()):
        variants = {json.dumps(x[0], sort_keys=True) for x in group}
        if len(variants) > 1:
            rejected.extend({"file": file, "line": line, "reason": "conflicting_date"} for _, file, line in group)
        else:
            accepted.append(group[0][0])
            rejected.extend({"file": file, "line": line, "reason": "identical_duplicate"} for _, file, line in group[1:])
    flags, missing = [], []
    days = {x["date"] for x in accepted}
    if accepted:
        cursor = date.fromisoformat(accepted[0]["date"])
        end = date.fromisoformat(accepted[-1]["date"])
        while cursor <= end:
            if cursor.weekday() < 5 and cursor.isoformat() not in days:
                missing.append(cursor.isoformat())
            cursor += timedelta(days=1)
        for previous, row in zip(accepted, accepted[1:]):
            change = row["close"] / previous["close"] - 1
            if abs(change) > 0.10:
                flags.append({"date": row["date"], "change": change, "action": "retained_for_review"})
    content = json.dumps({"cleaner_version": CLEANER_VERSION, "manifest": manifest, "as_of": cutoff.isoformat(), "rows": accepted}, sort_keys=True).encode()
    version = sha(content)
    report = {"dataset_version": version, "cleaner_version": CLEANER_VERSION, "as_of": cutoff.isoformat(), "sources": sources,
              "source": manifest["source"], "unit": manifest["unit"], "instrument": manifest["instrument"],
              "timing_verified": bool(manifest.get("timing_verified")), "live_approved": False,
              "rows_before": total, "rows_after": len(accepted), "rejected_counts": dict(Counter(x["reason"] for x in rejected)),
              "first": accepted[0]["date"] if accepted else None, "last": accepted[-1]["date"] if accepted else None,
              "missing_years": sorted(set(range(2020, 2027)) - {date.fromisoformat(x["date"]).year for x in accepted}),
              "weekday_gaps_not_verified_holidays": missing, "anomalies": flags, "rejected": rejected,
              "timing_evidence": manifest["timing_evidence"], "license_evidence": manifest["license_evidence"]}
    target = output / version
    if target.exists():
        raise FileExistsError("Snapshot exists; refusing to overwrite")
    target.mkdir(parents=True)
    with (target / "daily.csv").open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=["date", "open", "high", "low", "close", "closed_at", "available_at"])
        writer.writeheader()
        writer.writerows(accepted)
    report["clean_sha256"] = sha((target / "daily.csv").read_bytes())
    (target / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    (target / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return report, target


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--output", default="data/clean")
    parser.add_argument("--as-of", required=True)
    args = parser.parse_args()
    report, target = clean(args.manifest, args.output, args.as_of)
    print(json.dumps({k: report[k] for k in ("dataset_version", "rows_before", "rows_after", "rejected_counts", "first", "last", "missing_years")}))
    print(target)
