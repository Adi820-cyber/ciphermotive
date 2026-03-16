# CypherMotive Local Dev Launch Script (PowerShell)
Write-Host "[CypherMotive] Starting Local Stack..." -ForegroundColor Cyan

$Root = Get-Location
$EnvFile = Join-Path $Root ".env.local"

# 1. Node.js Services
Write-Host "[1/3] Launching Node.js Services..." -ForegroundColor Yellow

# Auth Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/auth-service; `$env:NODE_ENV='development'; node dist/index.js" -WindowStyle Normal
# WS Server
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/websocket-server; npx tsx src/index.ts" -WindowStyle Normal
# Case Management
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/case-mgmt-service; npx tsx src/index.ts" -WindowStyle Normal

# 2. Python Services
Write-Host "[2/3] Launching Python Services..." -ForegroundColor Yellow

# Forensics API
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/forensics-api; .\venv\Scripts\python -m uvicorn forensics_api.app:app --port 8000 --env-file '$EnvFile'" -WindowStyle Normal
# Address Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/address-service; .\venv\Scripts\python -m uvicorn address_service.main:app --port 8001 --env-file '$EnvFile'" -WindowStyle Normal
# Risk Engine
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd services/risk-engine; .\venv\Scripts\python -m uvicorn risk_engine.main:app --port 8003 --env-file '$EnvFile'" -WindowStyle Normal

# 3. Frontend
Write-Host "[3/3] Launching Web Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd apps/web; npm run dev" -WindowStyle Normal

Write-Host "[SUCCESS] All services initiated in separate windows." -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000"
Write-Host "API Health: http://localhost:8000/health"
