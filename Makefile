.PHONY: help up down dev seed logs clean install api-shell

DOCKER_COMPOSE = docker compose
WEB_DIR = apps/web
API_DIR = apps/api

# Default target
help:
	@echo ""
	@echo "  HomeOS — Household Operating System"
	@echo "  ======================================"
	@echo ""
	@echo "  Docker commands:"
	@echo "    make up       Start all services (Postgres + API + Web)"
	@echo "    make down     Stop all services"
	@echo "    make logs     Stream logs from all services"
	@echo "    make seed     Seed the database with demo data"
	@echo "    make clean    Stop and remove all containers and volumes"
	@echo ""
	@echo "  Local dev commands:"
	@echo "    make dev-api  Start FastAPI backend locally (needs local Postgres)"
	@echo "    make dev-web  Start Next.js frontend locally"
	@echo "    make install  Install all frontend dependencies"
	@echo ""
	@echo "  Demo login:"
	@echo "    Email:    admin@household.demo"
	@echo "    Password: demo1234"
	@echo ""

up:
	$(DOCKER_COMPOSE) up -d --build
	@echo ""
	@echo "  Services running:"
	@echo "    Web UI  → http://localhost:3000"
	@echo "    API     → http://localhost:8000"
	@echo "    API Docs → http://localhost:8000/docs"
	@echo ""

down:
	$(DOCKER_COMPOSE) down

logs:
	$(DOCKER_COMPOSE) logs -f

seed:
	@echo "Seeding database..."
	$(DOCKER_COMPOSE) exec api python -c "\
import sys; sys.path.insert(0, '.'); \
from scripts.seed_data import main; main()" || \
	DATABASE_URL=postgresql://hhos:hhos_pass@localhost:5433/household_os \
	python3 scripts/seed_data.py
	@echo "Seeding complete."

clean:
	$(DOCKER_COMPOSE) down -v --remove-orphans
	@echo "All containers and volumes removed."

# Local dev (no Docker)
dev-api:
	@echo "Starting API on port 8000..."
	cd $(API_DIR) && \
	DATABASE_URL=postgresql://hhos:hhos_pass@localhost:5432/household_os \
	JWT_SECRET=localdevsecret123456789abcdef \
	CORS_ORIGINS=http://localhost:3000 \
	.venv/bin/uvicorn app.main:app --port 8000 --reload

dev-web:
	@echo "Starting web UI on port 3000..."
	cd $(WEB_DIR) && NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev

install:
	cd $(WEB_DIR) && npm install

api-shell:
	$(DOCKER_COMPOSE) exec api bash
