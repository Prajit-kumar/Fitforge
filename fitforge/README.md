# FitForge — Forge your fitness

A production-ready, full-stack fitness tracker featuring real-time activity streaming
via Apache Kafka, JWT-secured REST APIs, and a glassmorphic Next.js dashboard with
animated Chart.js analytics.

## Features

- **Authentication** — JWT + bcrypt, protected routes, profile + BMI calculator
- **Workouts** — categories (strength / cardio / HIIT / yoga / custom), exercises with sets/reps/weight, auto-calorie estimation, filters
- **Meals** — daily macro tracking, calorie totals, doughnut visualization
- **Weight** — chronological log with auto-BMI, trend chart
- **Analytics** — weekly + monthly aggregates, goal progress
- **Live activity** — Apache Kafka producer/consumer + WebSocket bridge streams steps, heart rate, calories, distance
- **DevOps** — Dockerfiles for both apps, `docker-compose` for the full stack (Postgres + Kafka + Zookeeper + API + UI), CI workflow on GitHub Actions

## Tech stack

| Layer       | Tech                                                                |
| ----------- | ------------------------------------------------------------------- |
| Frontend    | Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Chart.js, React Query, Axios, Framer Motion, Zustand, react-hook-form, Lucide icons |
| Backend     | Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod, bcrypt, JWT, Helmet, rate-limit |
| Real-time   | Apache Kafka (KafkaJS) + WebSocket bridge (ws)                      |
| DevOps      | Docker, docker-compose, GitHub Actions                              |
| Deployment  | Render / Vercel for app, AWS EC2 or Render for backend, managed Postgres |

## Project structure

```
fitforge/
├── backend/                Express + Prisma + Kafka API
│   ├── prisma/schema.prisma
│   └── src/
│       ├── app.ts          App factory (helmet, cors, routes, errors)
│       ├── server.ts       HTTP + WS bootstrap, Kafka consumer
│       ├── config/env.ts   Typed env loader
│       ├── controllers/    Thin HTTP layer
│       ├── services/       Business logic
│       ├── routes/         /api/auth, /api/workouts, /api/meals, /api/weight, /api/analytics, /api/activity
│       ├── validators/     Zod schemas
│       ├── middleware/     auth, validate, errorHandler
│       ├── kafka/          producer, consumer, ws bridge, simulator
│       └── utils/          AppError, asyncHandler, BMI helpers
├── frontend/               Next.js App Router UI
│   └── src/
│       ├── app/            Routes (landing, auth, dashboard/*)
│       ├── components/     ui, layout, cards, charts
│       ├── services/       Axios clients
│       ├── store/          Zustand auth store
│       └── lib/cn.ts       clsx + tailwind-merge helper
├── docker-compose.yml
├── .github/workflows/      CI + deploy
└── docs/
```

## Quick start (Docker, recommended)

```bash
git clone <your-fork> fitforge
cd fitforge

# Spins up Postgres, Zookeeper, Kafka, API, UI
docker compose up -d --build

# Apply database migrations (one-time)
docker compose exec backend npx prisma migrate deploy
```

Visit:

- UI: <http://localhost:3000>
- API: <http://localhost:4000/health>

## Manual development

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev
# API listening on http://localhost:4000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
# UI on http://localhost:3000
```

### Stream synthetic activity

```bash
# Replace <USER_ID> with a real user id from the DB
cd backend
npm run kafka:producer -- <USER_ID>
```

The consumer in `backend/src/kafka/consumer.ts` persists each event and pushes it
to the connected user via the `/ws/activity?token=…` WebSocket. The frontend
**Live** page updates in real-time.

## Environment

### Backend (`backend/.env`)

| Var                  | Default                                              |
| -------------------- | ---------------------------------------------------- |
| `PORT`               | `4000`                                               |
| `DATABASE_URL`       | `postgresql://fitforge:fitforge@localhost:5432/...`  |
| `JWT_SECRET`         | (set in production)                                  |
| `JWT_EXPIRES_IN`     | `7d`                                                 |
| `KAFKA_BROKERS`      | `localhost:9092`                                     |
| `KAFKA_TOPIC_ACTIVITY` | `activity-stream`                                  |
| `CORS_ORIGIN`        | `http://localhost:3000`                              |

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000
```

## API reference

Auth (public + bearer):

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me           (auth)
PATCH  /api/auth/profile      (auth)
```

Workouts (auth):

```
GET    /api/workouts?category=&from=&to=&page=&pageSize=
POST   /api/workouts
GET    /api/workouts/:id
PATCH  /api/workouts/:id
DELETE /api/workouts/:id
```

Meals (auth):

```
GET    /api/meals
GET    /api/meals/daily?date=ISO
POST   /api/meals
PATCH  /api/meals/:id
DELETE /api/meals/:id
```

Weight (auth):

```
GET    /api/weight
POST   /api/weight
DELETE /api/weight/:id
```

Analytics (auth):

```
GET    /api/analytics/weekly
GET    /api/analytics/monthly
GET    /api/analytics/goals
```

Activity (auth):

```
POST   /api/activity/stream      → publishes to Kafka
GET    /api/activity/live        → latest sample per metric
GET    /api/activity/history?hours=24&activityType=steps
WS     /ws/activity?token=JWT    → real-time push
```

## Database schema

See `backend/prisma/schema.prisma`. Models: `User`, `Workout`, `Exercise`, `Meal`,
`WeightLog`, `ActivityStream`. Cascading deletes on user removal, indexes on
hot read paths (`userId,createdAt`, `userId,recordedAt`, etc.).

## CI/CD

`/.github/workflows/ci.yml` runs:

1. Backend: `npm ci`, `prisma generate`, `prisma migrate deploy` (against an
   ephemeral Postgres service), `npm run lint`, `npm run build`, `npm test`.
2. Frontend: `npm ci`, `lint`, `build`.
3. Docker buildx smoke build for both images.

`/.github/workflows/deploy.yml` is a manual / `main`-branch deploy hook that
calls Render / Vercel deploy URLs (or SSHes into EC2) when secrets are present.

## Security

- Passwords are hashed with **bcrypt** (configurable rounds)
- All authenticated routes verify a **JWT** Bearer token (`/middleware/auth.ts`)
- All inputs validated with **Zod** before reaching services
- **Helmet**, CORS allow-list, and **express-rate-limit** are applied globally
- Prisma uses parameterised queries — no string-concat SQL

## Roadmap

Production-ready next steps:

- Custom user goals (move from defaults to per-user records)
- Push notifications (web push) on goal milestones
- Coach role for trainer dashboards
- Wearable webhooks (Garmin, Apple Health, Fitbit) instead of the simulator
- Snapshot tests for charts, contract tests for the API

## License

MIT — build, learn, fork, ship.
