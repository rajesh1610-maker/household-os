# HomeOS — Household Operating System

> The operating system for your home. Manage everything from appliances and warranties to maintenance schedules and shared tasks — in one place.

---

## What is HomeOS?

HomeOS is a practical household management platform that helps individuals, couples, families, and caregivers stay on top of the operational complexity of running a home.

It answers questions like:
- What do I own, where is it, and when did I buy it?
- Which warranties are expiring soon?
- What maintenance is due this month?
- Where are my important documents?
- Which subscriptions renew this week?
- What tasks are overdue?

---

## Features

| Module | What it does |
|---|---|
| **Inventory** | Track every item you own — brand, model, location, condition, value |
| **Locations** | Map your home — rooms, closets, shelves, zones |
| **Documents** | Upload and tag receipts, manuals, warranties, insurance docs |
| **Warranties** | Track coverage expiration with countdown reminders |
| **Maintenance** | Recurring plans for HVAC, appliances, seasonal tasks |
| **Tasks** | Household to-do list with assignments and due dates |
| **Subscriptions** | Monthly/annual costs with renewal tracking |
| **Notifications** | Alerts for overdue maintenance, expiring warranties, renewals |
| **Dashboard** | Unified view of everything due and recently changed |
| **Search** | Find anything across items, documents, warranties |

---

## Quick Start (Docker)

```bash
# 1. Clone and enter the project
cd household-os

# 2. Copy environment file
cp .env.example .env

# 3. Start all services
make up

# 4. Seed demo data
make seed
```

Then open **http://localhost:3000** and log in with:

```
Email:    admin@household.demo
Password: demo1234
```

---

## Architecture

```
household-os/
├── apps/
│   ├── api/        FastAPI backend (Python 3.11)
│   └── web/        Next.js 14 frontend (TypeScript)
├── scripts/        Seed data, utilities
├── docs/           Architecture, personas, domain model
└── docker-compose.yml
```

### Tech stack

**Frontend**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS (custom warm palette)
- Lucide React icons
- SWR for data fetching
- React Hook Form + Zod validation
- Recharts for analytics
- react-hot-toast for notifications

**Backend**
- FastAPI
- SQLAlchemy 2.0 + PostgreSQL 15
- JWT authentication (python-jose)
- bcrypt password hashing
- python-multipart for file uploads
- Pydantic v2 schemas
- Alembic migrations

**Infrastructure**
- Docker + Docker Compose
- Static file serving for uploads

---

## Local Development (no Docker)

### Backend

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Start API (assumes local Postgres running)
DATABASE_URL=postgresql://hhos:hhos_pass@localhost:5432/household_os \
SECRET_KEY=localdevsecret123456789abcdef \
CORS_ORIGINS=http://localhost:3000 \
uvicorn app.main:app --port 8000 --reload
```

### Frontend

```bash
cd apps/web
npm install
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Owner (demo) | admin@household.demo | demo1234 |

---

## API Documentation

With the API running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## Domain Model (key relationships)

```
Household
  ├── Members (User, Role)
  ├── Locations (Room → Closet → Shelf)
  ├── InventoryItems → Location, Category, Warranty, MaintenancePlan
  ├── Documents → Item, Warranty, Location
  ├── Warranties → Item
  ├── MaintenancePlans → Item, Location → Occurrences
  ├── Tasks → Item, Location, Member
  ├── Subscriptions
  ├── Notifications
  └── AuditEvents
```

---

## Roadmap

### Phase 1 (MVP — current)
- [x] Household creation and member roles
- [x] Inventory management with locations
- [x] Document vault
- [x] Warranty tracking
- [x] Maintenance scheduler
- [x] Task manager
- [x] Subscription tracker
- [x] Dashboard and search
- [x] Audit log

### Phase 2
- [ ] OCR receipt extraction
- [ ] Emergency packet view
- [ ] Household monthly summary
- [ ] Maintenance template library
- [ ] Email notifications

### Phase 3
- [ ] Mobile app (React Native)
- [ ] Barcode / QR scanning for items
- [ ] Insurance claim pack generation
- [ ] Budget overlays
- [ ] AI-assisted Q&A over household data

---

## Design Principles

1. **Inventory is the backbone** — all items link naturally to documents, receipts, warranties, locations, and maintenance
2. **Document vault is first-class** — retrieval and linkage, not just file storage
3. **Reminders must be trusted** — timely, configurable, never noisy
4. **Always show the source** — distinguish user-entered, extracted, and inferred values
