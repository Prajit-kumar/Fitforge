# Architecture

FitForge follows a layered, modular full-stack design.

## High-level

```
                ┌─────────────────────────┐
                │      Next.js (UI)       │
                │  /app /components /lib  │
                └───────────┬─────────────┘
                            │ Axios / WebSocket
                            ▼
                ┌─────────────────────────┐
                │    Express + TS API     │
                │ routes → controllers →  │
                │   services → Prisma     │
                └───────┬──────────┬──────┘
                        │          │
              ┌─────────▼──┐    ┌─▼──────────────┐
              │ PostgreSQL │    │ Apache Kafka    │
              └────────────┘    │  topic: activity│
                                └────────┬────────┘
                                         │
                              consumer ──┴──> WebSocket bridge ──> UI
```

## Backend layers

- **Routes** — declare HTTP surface, wire validation + auth middleware
- **Controllers** — thin: parse request, call service, format response
- **Services** — business logic, transaction boundaries, throw `AppError`
- **Validators** — Zod schemas for body & query
- **Middleware** — `authenticate`, `requireRole`, `validateBody/Query`,
  `errorHandler`, `notFoundHandler`
- **Kafka** — `producer.ts` (publish), `consumer.ts` (persist + broadcast),
  `wsServer.ts` (per-user push via JWT-authenticated upgrade)

## Real-time data path

1. Client (or simulator) calls `POST /api/activity/stream`
2. Server publishes to Kafka topic (key = userId)
3. Kafka consumer reads the topic, dedupes, persists into `ActivityStream`
4. Consumer calls `broadcastToUser(userId, payload)` — only the matching
   WebSocket clients receive the event
5. UI updates Live page metrics + feed

## Frontend architecture

- **App Router** with `layout.tsx` per area (auth vs dashboard)
- **React Query** for server cache, deduped fetches and optimistic invalidation
- **Zustand** for the small auth slice (user, hydrate, signOut)
- **Tailwind + glass utilities** for dark, glassmorphic visuals
- **Framer Motion** for page-in animations and micro-interactions
- **Chart.js via react-chartjs-2** for line / bar / doughnut charts

## Failure modes

- Kafka unavailable: `publishActivity` fails → controller falls back to
  direct DB persistence (still 202)
- WS auth failure: socket is destroyed before upgrade
- Prisma unique conflict: returned as 409 by the global error handler
