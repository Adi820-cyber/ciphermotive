#!/usr/bin/env bash

set -e

# dev-setup.sh: Helper script to get the development environment running quickly

echo "==========================================="
echo "   CypherMotive Dev Environment Setup"
echo "==========================================="

echo "1. Checking prerequisites..."
if ! command -v docker &> /dev/null; then
    echo "ERROR: Docker is not installed."
    exit 1
fi
if ! command -v pnpm &> /dev/null; then
    echo "ERROR: pnpm is not installed."
    exit 1
fi

echo "2. Installing Node.js monorepo dependencies..."
pnpm install

echo "3. Starting Infrastructure services..."
docker compose -f docker-compose.infra.yml up -d
echo "Waiting 15 seconds for DBs to initialize..."
sleep 15

echo "4. Running Database Migrations..."
cd services/forensics-api
uv run alembic upgrade head
cd ../../

echo "5. Seeding default data..."
# Stub for seeding script
echo "Seed placeholder matched!"

echo "==========================================="
echo "Setup complete! You can now start the services."
echo "Run: docker compose up -d"
echo "==========================================="
