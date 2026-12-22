# Deployment Guide — Shri Akkalkot Pratishthan (Swami Samarth Math, Sangli)

This repository includes full-stack Next.js 16 + React 19 + Tailwind CSS v4 + Prisma application code, database schema (SQLite for local dev & PostgreSQL `prisma/schema.postgresql.prisma` for production), seed script, and deployment configurations.

---

## 1. Recommended Cloud Deployment (Vercel + Managed PostgreSQL + Cloudinary)

Because Vercel uses serverless/ephemeral compute, local SQLite (`file:./dev.db`) and local disk `/public/uploads` are not persistent there.

### Required External Services & Environment Variables
Set these in your hosting dashboard before deploying:

1. **Managed PostgreSQL** (Neon / Supabase / Railway / RDS):
   - `DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"`
   - When `DATABASE_URL` starts with `postgres://` or `postgresql://`, `vercel.json` automatically runs `scripts/prepare-db-schema.mjs` during build to switch Prisma to the PostgreSQL schema (`prisma/schema.postgresql.prisma`).

2. **Application Secrets** (generate 64+ random hex characters):
   - `AUTH_SECRET="..."`
   - `SETTINGS_ENCRYPTION_KEY="..."` (32+ bytes, used for AES-256-GCM encryption of SMTP password)
   - `NEXT_PUBLIC_APP_URL="https://your-temple-domain.org"`

3. **Cloudinary** (persistent media uploads from Admin Gallery, Events, Pages, Settings):
   - `CLOUDINARY_CLOUD_NAME="..."`
   - `CLOUDINARY_API_KEY="..."`
   - `CLOUDINARY_API_SECRET="..."`

4. **Razorpay** (live/test online donations + server-side HMAC verification + webhook):
   - `RAZORPAY_KEY_ID="..."`
   - `RAZORPAY_KEY_SECRET="..."`
   - `RAZORPAY_WEBHOOK_SECRET="..."`
   - Webhook endpoint URL in Razorpay Dashboard: `https://your-domain.org/api/donations/webhook`

5. **SMTP Email** (donation receipts, email verification, password reset, contact inquiry replies — can also be configured in **Admin -> Settings -> Email Settings**):
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

### First-Time Database Initialization (PostgreSQL)
From your local machine (pointing `.env` `DATABASE_URL` to your PostgreSQL URL) or in a one-off deploy shell:
```bash
npm install
npm run db:deploy:pg
npm run db:seed
```
> Note: After seeding, immediately log into `/login` as Super Admin and rotate default development credentials before going live, or edit `prisma/seed.ts` before seeding production.

---

## 2. Container / Self-Hosted VPS Deployment (Docker / Railway / Render)

A production `Dockerfile` is included at the repository root.

```bash
docker build --build-arg DATABASE_URL="postgresql://..." -t akkalkot-cms .
docker run -d -p 3000:3000 --env-file .env akkalkot-cms
```
On startup, the container checks `DATABASE_URL`, switches Prisma schema to PostgreSQL if needed, pushes schema tables (`prisma db push`), and starts Next.js on port `3000`.
For the first launch, seed initial roles, permissions, default temple settings, and admin user once:
```bash
docker exec <container_id> npm run db:seed
```

---

## 3. Local Development & Testing (Windows / macOS / Linux)

```bash
cp .env.example .env
npm install
npm run db:generate
npx prisma db push
npm run db:seed
npm run build
npm test
npm run start
```
Open `http://localhost:3000` (Public Website) and `http://localhost:3000/login` (Admin CMS).
