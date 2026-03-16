@echo off
SETLOCAL EnableDelayedExpansion

echo [CypherMotive] Starting Local Microservices Stack...
set ENV_FILE=%~dp0.env.local

:: Check if .env.local exists
if not exist "%ENV_FILE%" (
    echo [ERROR] .env.local not found. Run setup first.
    exit /b 1
)

:: 1. Launch Node.js Services (Parallel Background)
echo [1/3] Launching Node.js Services...

start /B "Auth Service" cmd /c "cd services\auth-service && npm run dev"
start /B "WS Server" cmd /c "cd services\websocket-server && npm run dev"
start /B "Case Mgmt" cmd /c "cd services\case-mgmt-service && npm run dev"

:: 2. Launch Python Services (Parallel Background)
echo [2/3] Launching Python Services...

start /B "Forensics API" cmd /c "cd services\forensics-api && .\venv\Scripts\python -m uvicorn forensics_api.app:app --port 8000 --env-file %ENV_FILE%"
start /B "Address Svc" cmd /c "cd services\address-service && .\venv\Scripts\python -m uvicorn address_service.main:app --port 8001 --env-file %ENV_FILE%"
start /B "Risk Engine" cmd /c "cd services\risk-engine && .\venv\Scripts\python -m uvicorn risk_engine.main:app --port 8003 --env-file %ENV_FILE%"
start /B "OSINT Svc" cmd /c "cd services\osint-service && .\venv\Scripts\python -m uvicorn osint_service.main:app --port 8005 --env-file %ENV_FILE%"
start /B "Analytics Svc" cmd /c "cd services\analytics-service && .\venv\Scripts\python -m uvicorn analytics_service.main:app --port 8006 --env-file %ENV_FILE%"

:: 3. Launch Frontend
echo [3/3] Launching Web Frontend...
start /B "Web" cmd /c "cd apps\web && npm run dev"

echo [SUCCESS] All services initiated.
echo Access Frontend at: http://localhost:3000
echo Access API Health at: http://localhost:8000/health
