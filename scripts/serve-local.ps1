param([int]$Port = 8010)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:APP_ENV = 'local'
$env:DATABASE_URL = 'sqlite:///./backend/local.db'
$env:RESEARCH_BUNDLE = 'artifacts/walkforward-v2'
$env:SERVE_FRONTEND = 'true'
$env:ALLOWED_ORIGINS = "http://127.0.0.1:$Port"
& ./.venv/Scripts/python.exe -m uvicorn backend.app:app --host 127.0.0.1 --port $Port
exit $LASTEXITCODE
