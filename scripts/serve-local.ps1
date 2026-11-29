param([int]$Port = 8010)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if (Test-Path 'backend/.env') {
  Remove-Item Env:APP_ENV, Env:DATABASE_URL, Env:RESEARCH_BUNDLE, Env:SERVE_FRONTEND, Env:ALLOWED_ORIGINS -ErrorAction SilentlyContinue
} else {
  $env:APP_ENV = 'local'
  $env:DATABASE_URL = 'sqlite:///./backend/local.db'
  $env:RESEARCH_BUNDLE = 'artifacts/walkforward-v2'
  $env:SERVE_FRONTEND = 'true'
  $env:ALLOWED_ORIGINS = "http://127.0.0.1:$Port,http://localhost:$Port"
}
& ./.venv/Scripts/python.exe -m uvicorn backend.app:app --host 127.0.0.1 --port $Port
exit $LASTEXITCODE
