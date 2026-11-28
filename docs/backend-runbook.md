# Local backend and verification (PowerShell)

> Cập nhật bản nộp 28/11/2026: model thật 1/5 phiên đã được nối ở chế độ research local. Dùng [quickstart README](../README.md#bản-đồ-án-chạy-local--28112026) và [báo cáo mới](submission-report.md). Các phần blocked/model-unavailable bên dưới là nhật ký trước khi có CSV đầy đủ; không mô tả trạng thái research hiện tại. Production/MySQL/provider vẫn chưa đạt.

Run from the repository root. Tested: Windows, Python 3.11.9, Node 26.13.1,
pnpm 10.34.3. The existing Make preview remains managed by Make. No second Vite
development server was started. A production SPA can be served by the API process
for local verification without depending on the Make preview.

## Install and migrate

```powershell
& 'C:/Users/ADMIN/AppData/Local/Programs/Python/Python311/python.exe' -m venv .venv
& ./.venv/Scripts/python.exe -m pip install -r backend/requirements.lock
npm exec --yes --package=pnpm@10.34.3 -- pnpm install --frozen-lockfile
$env:APP_ENV = 'local'
$env:DATABASE_URL = 'sqlite:///./backend/local.db'
& ./.venv/Scripts/python.exe -m alembic -c backend/alembic.ini upgrade head
& ./.venv/Scripts/python.exe -m alembic -c backend/alembic.ini check
```

`requirements.lock` captures the installed backend/ML/test/audit environment.
The smaller requirements files identify direct runtime/research dependencies.
SQLite is only a local/test convenience. For a MySQL environment, use a dedicated
database and set `DATABASE_URL` through a server secret store:
`mysql+pymysql://USER:PASSWORD@HOST/DB?charset=utf8mb4`. Never paste real credentials
in source, command history, frontend env, logs or reports. Alembic uses this URL.
Run migration rollback drills only against disposable databases; the automated
migration test creates its own temporary database. No MySQL execution is claimed.

## Run the local app with real authentication

```powershell
$env:VITE_USE_MOCKS = 'false'
$env:VITE_API_BASE_URL = '/api'
npm run build
node scripts/check-production.mjs
$env:SERVE_FRONTEND = 'true'
$env:ALLOWED_ORIGINS = 'http://127.0.0.1:8000'
& ./.venv/Scripts/python.exe -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000. Health: `/api/health`; local OpenAPI: `/api/docs`.
The health response explicitly says inference/payment readiness is false.
Daily history returns 503, evaluation is empty, models inactive. Public browser
quote/FX/monthly history remain separate and can report network/provider errors.
Registration starts at 0 tokens; passwords require at least 12 characters.

To use the Make preview with this backend, configure the preview's frontend env
with `VITE_USE_MOCKS=false` and a same-site reachable API URL, and allow its exact
Origin on the backend. `localhost` and `127.0.0.1` are different cookie sites:
use one spelling consistently. For staging use HTTPS on the same site (prefer
one host routing `/api`), `COOKIE_SECURE=true`, MySQL, exact CORS origins and
`APP_ENV=staging`. No staging URL was supplied or deployed.

Bootstrap an administrator in another PowerShell window, after migrations:

```powershell
& ./.venv/Scripts/python.exe -m backend.manage create-admin --email operator@example.test --name 'Local Operator'
```

The CLI prompts twice for the password; there is no default administrator.
Admin account listing, editing, locking, token adjustment and audit reads are
server-backed. Account creation/deletion in Admin, data mutation and model
publication remain blocked. The operator CLI never promotes an existing account.

## Dataset cleaning and research evaluation (blocked until real inputs exist)

Follow [data input instructions](../data/README.md). These commands are supplied
but **were not run on a real dataset**:

```powershell
Get-FileHash -Algorithm SHA256 data/raw/xauusd-daily-2020.csv
# Create data/manifest.local.json with actual hashes, licensed-use evidence,
# source timing, publication delay and all seven annual inputs.
& ./.venv/Scripts/python.exe -m backend.data_pipeline --manifest data/manifest.local.json --as-of '2026-11-28T00:00:00Z' --output data/clean
# Replace DATASET_SHA with the version emitted by the cleaner.
& ./.venv/Scripts/python.exe -m backend.ml --snapshot data/clean/DATASET_SHA --output artifacts/research
```

The cleaner never edits raw files or fills missing Close values. It refuses
overwrite, unexpected schema and changed checksums. It produces versioned CSV,
source manifest and rejection/gap/anomaly report. Data reports remain local
until redistribution rights are settled. Confirm timestamps before setting
`timing_verified=true`; that flag does not constitute a public-use license.

ML uses causal trailing OHLC return features, LightGBM and Naive on identical
target dates. Train/validation selection excludes labels crossing 2025/2026
boundaries; final fit uses pre-2026 labels. Selection is frozen before scoring
2026 and cannot be overwritten. Retrospective expanding folds inside 2020–2024
use the chosen configuration; they are diagnostics, not independent tuning
evidence. No macro variables, imputation, scaler, intervals or trading signals
are added. Reports include overlap and disjoint-window counts. Long horizons
with fewer than 30 validation/test samples are marked insufficient. In particular,
one-year labels anchored in 2026 cannot mature inside a 2026-only snapshot.
LSTM, GRU and Ensemble have no trained artifacts; all remain unavailable.
Research artifacts are never auto-published to the API.

## Token/payment checks

The default has no real payment provider and no callback accepting browser claims.
To test the **internal local simulator**, set `SANDBOX_PAYMENT_SECRET` to a fresh
random value of at least 32 characters in the backend process and restart it.
The simulator is forbidden in production. It uses its own HMAC protocol described
in [API contract](api-contract.md), not MoMo's signature protocol. No real QR,
payment URL, bank account or provider credentials are supplied. Orders are labeled
`environment:local-simulator`. Provider sandbox certification is still required.

`backend/tests/test_api.py` signs local test events and verifies wrong amount,
wrong merchant/signature, old timestamps, duplicate/concurrent callbacks,
late/failed/cancelled orders and owner isolation. It never contacts a payment
provider. Prediction transaction tests inject a deterministic test double to
verify pricing, concurrency and no-charge failures; these are not real forecasts.

## Re-run verification

```powershell
& ./.venv/Scripts/python.exe -m pytest backend/tests -q --junitxml=backend/reports/tests.xml
npm test
npm run typecheck
npm run build
node scripts/check-production.mjs
& ./.venv/Scripts/python.exe -m pip_audit -r backend/requirements-ml.txt --format=json --output backend/dependency-audit.json
npm exec --yes --package=pnpm@10.34.3 -- pnpm audit --json
npx playwright install chromium
# API process must be running with SERVE_FRONTEND=true and the build above.
$env:RUN_BACKEND_E2E = 'true'
$env:PLAYWRIGHT_BASE_URL = 'http://127.0.0.1:8000'
npm run test:e2e -- tests/browser/backend-local.spec.ts
# Original preview tests still require a reachable Make preview and demo mode.
# Do not run the demo success assertions against an unavailable real ML service.
Remove-Item Env:RUN_BACKEND_E2E -ErrorAction SilentlyContinue
& ./.venv/Scripts/python.exe -m backend.release_gate --output docs/release-gate.json
```

The release gate exits 1 while mandatory evidence is missing. This is the expected
result, not a passing production gate. See [current release report](release-report.md).
