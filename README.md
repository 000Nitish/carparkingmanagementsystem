# ParkEase — Parking Management System

A full-stack parking management application built with **Next.js 14**, **PostgreSQL**, **Prisma**, **Elasticsearch**, and **JWT authentication**.

## Features

- **Authentication** — Register, login, JWT-based sessions with role-based access (Admin / Assistant)
- **Assistant Operations** — Vehicle entry, exit with server-side billing, personal history
- **Admin Dashboard** — Live parked vehicles, exited vehicles, revenue reports, stats
- **Elasticsearch Search** — Full-text search across vehicles with filters
- **Billing** — Server-side calculation: BIKE ₹5/min, CAR ₹10/min, TRUCK ₹15/min

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), Tailwind CSS, Recharts |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Search | Elasticsearch |
| Auth | JWT (jsonwebtoken) + bcryptjs |

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Elasticsearch 8.x (optional, required for search feature)

## Setup

### 1. Clone and install dependencies

```bash
cd ParkingManagement
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/parking_db
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
ELASTICSEARCH_URL=http://localhost:9200
NEXT_PUBLIC_APP_NAME=ParkEase
```

### 3. Set up the database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed sample data
npm run db:seed
```

### 4. Sync data to Elasticsearch (optional)

Ensure Elasticsearch is running, then:

```bash
npm run sync:elastic
```

Or directly:

```bash
npx ts-node --compiler-options {"module":"CommonJS"} scripts/syncToElastic.ts
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Default Seed Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@parkease.com | admin123 |
| Assistant | assistant1@parkease.com | pass123 |
| Assistant | assistant2@parkease.com | pass123 |

## API Routes

### Authentication
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT |
| GET | `/api/auth/me` | Get current user |

### Assistant (requires ASSISTANT role)
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/assistant/entry` | Register vehicle entry |
| POST | `/api/assistant/exit` | Mark exit & generate bill |
| GET | `/api/assistant/history` | Assistant's vehicle history |

### Admin (requires ADMIN role)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/vehicles/current` | Currently parked vehicles |
| GET | `/api/admin/vehicles/left` | Exited vehicles (optional `?date=`) |
| GET | `/api/admin/revenue/daily` | 30-day revenue summary |
| GET | `/api/admin/stats` | Dashboard stats overview |

### Search (requires auth)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/search?q=...` | Elasticsearch vehicle search |

## Billing Rules

| Vehicle Type | Rate |
|-------------|------|
| BIKE | ₹5/min |
| CAR | ₹10/min |
| TRUCK | ₹15/min |

Formula: `billAmount = Math.ceil((exitTime - entryTime) / 60000) × rate`

Minimum charge: 1 minute even if parked for less.

## Project Structure

```
/app
  /login, /register, /unauthorized
  /admin/dashboard, /vehicles/current, /vehicles/left, /search, /revenue
  /assistant/dashboard, /entry, /exit, /history
  /api/auth, /api/admin, /api/assistant, /api/search
/components   — Shared UI components
/lib          — prisma, auth, billing, elastic, middleware, utils
/prisma       — schema.prisma, seed.ts
/scripts      — syncToElastic.ts
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to DB |
| `npm run db:seed` | Seed sample data |
| `npm run sync:elastic` | Sync vehicles to Elasticsearch |

## License

MIT
