"""Evidence inventory, not an automatic production approval tool."""
import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET


def gate(root):
    root = Path(root)
    checks = []
    def add(name, passed, evidence):
        checks.append({"gate": name, "passed": bool(passed), "evidence": evidence})
    xml = root / "backend/reports/tests.xml"
    if xml.exists():
        suites = ET.parse(xml).getroot()
        total = sum(int(x.get("tests", 0)) for x in suites.iter("testsuite"))
        failed = sum(int(x.get("failures", 0)) + int(x.get("errors", 0)) for x in suites.iter("testsuite"))
        add("local_python_tests", total > 0 and failed == 0, f"backend/reports/tests.xml: {total} tests, {failed} failed/errors")
    else:
        add("local_python_tests", False, "Missing test report")
    browser = root / "backend/reports/browser.json"
    if browser.exists():
        stats = json.loads(browser.read_text(encoding="utf-8-sig"))["stats"]
        add("local_browser_tests", stats["expected"] >= 6 and stats["unexpected"] == 0,
            f"backend/reports/browser.json: {stats['expected']} passed, {stats['unexpected']} unexpected")
    else:
        add("local_browser_tests", False, "Missing browser report")
    audit = root / "backend/dependency-audit.json"
    if audit.exists():
        packages = json.loads(audit.read_text(encoding="utf-8"))["dependencies"]
        add("python_dependency_audit", not any(x.get("vulns") for x in packages), str(audit.relative_to(root)))
    else:
        add("python_dependency_audit", False, "Missing dependency audit")
    # These require externally verified evidence, not a checkbox or an env toggle.
    for name, reason in (
        ("licensed_daily_dataset", "No permitted 2020–2026 raw CSV snapshot, historical close/publication timestamps or reviewed source calendar"),
        ("independent_model_evaluation", "No real Train 2020–2024 / Validation 2025 / Test 2026 evaluation; synthetic invariant tests are not model evidence"),
        ("validated_live_inference", "Default runner disabled; no approved model deployment/calendar adapter"),
        ("mysql_integration", "MySQL service/credentials unavailable; SQLite evidence does not satisfy this gate"),
        ("provider_sandbox", "Internal HMAC simulator is not a bank or MoMo sandbox verification"),
        ("staging_https_and_security", "No deployed staging URL, proxy/rate-limit verification or staging security tests"),
        ("backup_restore_monitoring", "No environment-specific backup/restore, monitoring or failover evidence"),
        ("rollback_and_performance", "No deployed backend/model rollback or Lighthouse/performance measurement"),
    ):
        add(name, False, reason)
    return {"status": "LOCAL_PARTIAL_ONLY", "public_release_ready": False,
            "note": "Update this inventory only after executing and reviewing each outstanding gate.", "checks": checks}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="docs/release-gate.json")
    args = parser.parse_args()
    result = gate(Path(__file__).resolve().parent.parent)
    Path(args.output).write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps({"status": result["status"], "passed": sum(x["passed"] for x in result["checks"]),
                      "blocked": sum(not x["passed"] for x in result["checks"])}))
    raise SystemExit(1)  # A release gate must fail while mandatory evidence is missing.
