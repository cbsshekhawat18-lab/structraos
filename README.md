<div align="center">

# StructraOS

### Build Smarter. Manage Better.

**A construction management platform that replaces spreadsheets — quote house plans, price every line item, manage material selections and upgrades, and take client submissions through approval, all in one role-based system.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Django](https://img.shields.io/badge/Django-4.2-092E20?logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-3.15-A30000?logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Celery](https://img.shields.io/badge/Celery-5-37814A?logo=celery&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

![StructraOS Dashboard](docs/screenshots/dashboard.png)

</div>

---

## What is StructraOS?

StructraOS is a full-stack platform for home builders and construction companies. It turns the messy, spreadsheet-driven quoting process into a single source of truth: every house plan, its line-item cost breakdown, the regional pricing grid, optional upgrades, and the material palettes clients choose from — managed in one place, with a clean audit trail and role-based access for staff and clients.

### Who is it for?

- **Builders & construction firms** that quote custom homes and want to retire fragile spreadsheets.
- **Sales / office staff** who manage enquiries and walk clients through plan pricing and upgrades.
- **Clients** who need a simple portal to review their project, pick materials, and submit selections for approval.

### What it does

| Module | What it gives you |
| --- | --- |
| **House Plans** | Catalogue every plan with base cost, square footage, beds/baths, and client visibility toggles. |
| **Price Breakdown** | Per-plan line items grouped by category (structure, interior, electrical, site…) with live totals and CSV export. |
| **Pricing Grid & ZIP Codes** | Region-aware pricing factors so the same plan prices correctly by location. |
| **Material Collections** | Curate exterior, door, and roof swatch palettes clients choose from during configuration. |
| **Upgrades** | Optional upgrade catalogue that rolls into the estimate. |
| **Enquiries & Submissions** | Capture leads, then move client submissions through Submitted → Under Review → Approved with notifications. |
| **Projects & Clients** | Link plans to client projects and companies. |
| **Audit Logs & Exports** | Full change history plus Excel/PDF exports. |
| **Role-based portals** | Separate **Admin**, **Staff**, and **Client** experiences from one codebase. |

---

## Screenshots

| Admin Dashboard | Price Breakdown |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Price Breakdown](docs/screenshots/price-breakdown.png) |

| Material Collections | Edit House Plan |
| --- | --- |
| ![Material Collections](docs/screenshots/material-collections.png) | ![Edit House Plan](docs/screenshots/edit-house-plan.png) |

---

## Tech Stack

**Frontend** — React 18 · Vite 5 · Redux Toolkit · CoreUI React 5.5 · React Router · React Hook Form
**Backend** — Python 3.11 · Django 4.2 · Django REST Framework · SimpleJWT · Celery
**Data & Infra** — PostgreSQL 15 · Redis · Docker Compose · Nginx · Gunicorn
**API docs** — OpenAPI schema via drf-spectacular (Swagger + ReDoc)

---

## Quick Start

> The fastest path uses Docker. A manual (no-Docker) path is below it.

### Option A — Docker (recommended)

```bash
# 1. Clone
git clone https://github.com/<your-username>/structraos.git
cd structraos

# 2. Create your env file
cp .env.example .env        # or:  make setup

# 3. Build & start everything (db, redis, api, worker, frontend, nginx)
docker compose up -d --build   # or:  make up

# 4. Load demo data + demo logins
docker compose exec api python manage.py seed_demo   # or:  make seed
```

Now open:

- **App** → http://localhost:3000
- **API docs (Swagger)** → http://localhost:8000/api/docs/
- **API docs (ReDoc)** → http://localhost:8000/api/redoc/

### Option B — Manual (local dev)

**Requirements:** Python 3.11+, Node 20+, and a PostgreSQL 15 instance on `localhost:5432`.

```bash
# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example ../.env          # adjust DB_HOST=localhost, DB_PASSWORD, etc.
python manage.py migrate
python manage.py seed_demo          # demo data + logins
python manage.py runserver 0.0.0.0:8000

# Frontend (in a second terminal)
cd frontend
npm install
npm run dev                         # http://localhost:3000
```

### Using the Makefile

```bash
make help     # list all targets
make setup    # create .env
make up       # docker: build + start
make seed     # docker: load demo data
make down     # docker: stop
make test     # run backend tests
```

---

## Demo Logins

After `make seed` (or `python manage.py seed_demo`), every account uses the password **`admin123`**:

| Role | Email |
| --- | --- |
| **Admin** | `admin@structraos.com` |
| **Staff** | `sarah.staff@structraos.com` · `james.staff@structraos.com` |
| **Client** | `nikk.martin@example.com` · `sarah.lee@example.com` · `james.cooper@example.com` |

> ⚠️ Demo credentials are for local evaluation only. Change `SECRET_KEY` and all passwords before deploying.

---

## Project Structure

```
.
├── backend/                 # Django + DRF API
│   ├── core/                # settings, urls, celery, middleware
│   ├── accounts/            # auth, users, JWT, seed_demo command
│   ├── plans/ pricing/ upgrades/ enquiries/
│   ├── materials/ projects/ snapshots/ exports/
│   ├── notifications/ audit/ tasks/ services/
│   └── manage.py
├── frontend/                # React + Vite SPA
│   ├── src/
│   │   ├── pages/           # admin / staff / client portals
│   │   ├── components/      # layout, sidebar, header, shared UI
│   │   ├── api/             # axios API clients
│   │   ├── store/           # Redux Toolkit slices
│   │   └── routes/          # role-based routing
│   └── public/              # favicon, robots.txt, sitemap.xml, manifest
├── nginx/                   # reverse-proxy config
├── docker-compose.yml       # dev stack
├── docker-compose.prod.yml  # production stack
└── Makefile                 # convenience targets
```

---

## Configuration

All configuration is via environment variables — see [`.env.example`](.env.example). Key ones:

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Django secret — **change in production** |
| `DEBUG` | `True` for local, `False` for production |
| `DB_*` | PostgreSQL connection |
| `REDIS_URL` / `CELERY_BROKER_URL` | Redis for cache + Celery |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `EMAIL_*` | SMTP for notifications |

---

## API

The REST API is served under `/api/v1/` and documented automatically:

- **Swagger UI** — `/api/docs/`
- **ReDoc** — `/api/redoc/`
- **OpenAPI schema** — `/api/schema/`

Authentication uses JWT (SimpleJWT): obtain a token at `/api/v1/auth/`, then send `Authorization: Bearer <token>`.

---

## License

Released under the [MIT License](LICENSE) — **free to use, modify, and ship**, for personal or commercial projects. No strings attached.

> ⭐ **All I ask: if StructraOS helps you, give the repo a star.** That's the only "payment" — it helps others find the project and keeps it growing.

**StructraOS** — built by **Chandrabhan Shekhawat** · [Gigai Kripa Services](https://gigaikripaservices.com/)
Copyright © 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
