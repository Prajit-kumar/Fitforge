# Deployment guide

## Database

Use a managed Postgres (Render, Supabase, Neon, RDS, Cloud SQL). Set
`DATABASE_URL` accordingly. Run migrations once per release:

```bash
npx prisma migrate deploy
```

## Backend (Render or AWS EC2)

### Render

1. Create a new "Web Service" from the `backend/` directory.
2. Build command: `npm ci && npx prisma generate && npm run build`
3. Start command: `npx prisma migrate deploy && node dist/server.js`
4. Set env: `DATABASE_URL`, `JWT_SECRET`, `KAFKA_BROKERS`, `CORS_ORIGIN`.
5. Add a "Deploy hook" and store as the GitHub secret
   `RENDER_BACKEND_DEPLOY_HOOK` so `deploy.yml` can trigger it.

### AWS EC2 (Docker)

```bash
ssh ubuntu@your-ec2
git clone <repo> fitforge && cd fitforge
docker compose up -d --build
```

Open ports 3000 (UI), 4000 (API), 9092 (Kafka, internal) in the security group.

## Frontend (Vercel or Render)

- Vercel: import the repo, set `Root Directory` to `frontend`, add
  `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WS_URL` env vars.
- Render: "Static Site" with `npm run build` and serve from `.next`.

## Kafka

For development, the bundled `confluentinc/cp-kafka` is enough. In production,
prefer a managed service such as Confluent Cloud or AWS MSK. Update
`KAFKA_BROKERS` to a comma-separated list of brokers and add SASL credentials
to the `Kafka` client config in `backend/src/kafka/client.ts` if needed.
