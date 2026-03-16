# CypherMotive

> **Cryptocurrency Tracking & Risk Assessment System**  
> SIH25228 — Smart India Hackathon 2024/2025

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

CypherMotive is an end-to-end blockchain forensics platform that enables Indian law enforcement to trace cryptocurrency fund flows, score address risk, and attribute wallets to real-world entities using OSINT and ML.

---

## Architecture

```
apps/web              React 18 SPA (Vite + TypeScript + Tailwind)
services/
  forensics-api       Python FastAPI — main orchestration API (port 8000)
  address-service     Python FastAPI — address lookup (port 8001)
  tx-tracer-service   Node.js Express — graph traversal (port 8002)
  risk-engine         Python FastAPI — risk scoring (port 8003)
  case-mgmt-service   Node.js Apollo GraphQL — case management (port 8004)
  osint-service       Python FastAPI + Celery — OSINT (port 8005)
  analytics-service   Python FastAPI — analytics (port 8006)
  auth-service        Node.js Express — authentication (port 8007)
  notification-service Node.js Express — notifications (port 8008)
  websocket-server    Node.js Socket.IO — real-time events (port 8009)
packages/
  shared-types        TypeScript types shared across JS services + frontend
  shared-validators   Zod schemas for address validation
  shared-python-utils Python utility library
```

## Quick Start

```bash
# 1. Clone and install dependencies
git clone https://github.com/your-org/cyphermotive.git
cd cyphermotive
pnpm install          # Node.js workspaces
uv sync               # Python workspaces

# 2. Configure environment
cp .env.example .env
# Edit .env with your API keys

# 3. Start infrastructure
docker compose -f docker-compose.infra.yml up -d

# 4. Start all services
docker compose up -d

# 5. Open the web app
open http://localhost:3000
```

## Service Ports

| Service | Port | Tech |
|---------|------|------|
| Web App | 3000 | React/Vite |
| Forensics API | 8000 | Python/FastAPI |
| Address Service | 8001 | Python/FastAPI |
| TX Tracer | 8002 | Node.js/Express |
| Risk Engine | 8003 | Python/FastAPI |
| Case Mgmt | 8004 | Node.js/Apollo |
| OSINT Service | 8005 | Python/FastAPI |
| Analytics | 8006 | Python/FastAPI |
| Auth Service | 8007 | Node.js/Express |
| Notification | 8008 | Node.js/Express |
| WebSocket | 8009 | Node.js/Socket.IO |
| Neo4j Browser | 7474 | - |
| PostgreSQL | 5432 | - |
| Redis | 6379 | - |
| MongoDB | 27017 | - |
| Kafka | 9092 | - |
| MinIO Console | 9001 | - |

## License

MIT — see [LICENSE](LICENSE)
