# ============================================================================
#  StructraOS — Build Smarter. Manage Better.
#  Convenience targets for installing, running, and managing the platform.
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
# ============================================================================
.DEFAULT_GOAL := help
.PHONY: help setup up down logs seed migrate superuser test build clean \
        backend frontend install-backend install-frontend

## ─────────────────────────── Docker (recommended) ───────────────────────────

setup:  ## First-time setup: create .env from the example
	@test -f .env || cp .env.example .env
	@echo "✓ .env ready. Now run:  make up  &&  make seed"

up:  ## Build + start the full stack (db, redis, api, worker, frontend, nginx)
	docker compose up -d --build
	@echo "✓ API → http://localhost:8000/api/docs/   Frontend → http://localhost:3000"

down:  ## Stop and remove all containers
	docker compose down

logs:  ## Tail logs from all services
	docker compose logs -f

migrate:  ## Apply database migrations (inside the api container)
	docker compose exec api python manage.py migrate

seed:  ## Load realistic demo data + demo logins (password: admin123)
	docker compose exec api python manage.py seed_demo
	@echo "✓ Demo ready — login as admin@structraos.com / admin123"

superuser:  ## Create a Django superuser
	docker compose exec api python manage.py createsuperuser

## ─────────────────────────── Local (no Docker) ──────────────────────────────

install-backend:  ## Create venv + install Python deps
	cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt

install-frontend:  ## Install Node deps
	cd frontend && npm install

backend:  ## Run the Django dev server locally (needs Postgres on :5432)
	cd backend && .venv/bin/python manage.py migrate && \
	.venv/bin/python manage.py seed_demo && \
	.venv/bin/python manage.py runserver 0.0.0.0:8000

frontend:  ## Run the Vite dev server locally (http://localhost:3000)
	cd frontend && npm run dev

## ─────────────────────────── Quality ────────────────────────────────────────

test:  ## Run the backend test suite
	cd backend && .venv/bin/pytest -q

build:  ## Production build of the frontend
	cd frontend && npm run build

clean:  ## Remove build artifacts and caches
	rm -rf frontend/dist backend/staticfiles
	find . -type d -name __pycache__ -prune -exec rm -rf {} +

help:  ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
	awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'
