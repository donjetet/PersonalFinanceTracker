# Personal Finance Tracker

[![CI](https://github.com/donjetet/PersonalFinanceTracker/actions/workflows/ci.yml/badge.svg)](https://github.com/donjetet/PersonalFinanceTracker/actions/workflows/ci.yml)

A full-stack personal finance tracker built with **Next.js 16**, **Node.js/Express**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **Recharts**.

## Features

- **Authentication** — JWT-based with access + refresh tokens (httpOnly cookies)
- **Transactions** — Log income/expenses with categories, descriptions, notes, dates
- **Categories** — 15 default system categories + create custom ones (icon + color)
- **Budgets** — Set monthly spending limits per category with progress bars
- **Analytics Dashboard** — Summary cards, spending trend (line), category breakdown (pie), income vs expenses (bar), budget status widget
- **Recurring Transactions** — Daily/weekly/monthly auto-generation via cron job
- **CSV Import** — Drag-and-drop CSV wizard with column mapping and preview
- **Email Alerts** — Budget alert emails when spending reaches 80%+ (optional)

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| Charts | Recharts |
| State/Data | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| Backend | Node.js, Express, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (jsonwebtoken) |
| Email | Nodemailer |
| CSV | csv-parse |
| Testing | Vitest, Supertest, React Testing Library, GitHub Actions |
| Jobs | Vercel Cron in production, node-cron locally |

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

1. **Install dependencies**
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

2. **Configure server environment**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env — set your JWT secrets (min 32 chars)
   ```

3. **Run database migrations**
   ```bash
   cd server
   npm run db:migrate
   ```

4. **Configure client environment**
   ```bash
   cd client
   cp .env.local.example .env.local
   ```

5. **Start both servers**
   ```bash
   # From root directory
   npm run dev
   ```

   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

### Email Alerts (optional)

Set in `server/.env`:
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=you@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=you@gmail.com
```

Leave `EMAIL_HOST` blank to disable email alerts.

## Testing

```bash
npm test            # server and client test suites
npm run typecheck   # TypeScript in both workspaces
```

- **API (32 tests, `server/tests/`)** — Vitest and Supertest against the real Express app. The database is an in-memory stand-in that enforces the schema's unique constraints, so no PostgreSQL is needed. Covers sign-up, login, `/me`, refresh-token rotation and reuse, logout revocation, the auth rate limit, recurring-rule scheduling, and the cron endpoint's secret check.
- **Forms (10 tests, `client/src/**/*.test.tsx`)** — Vitest and React Testing Library on the register and transaction forms: validation messages, errors linked to their fields for screen readers, and the exact payload sent to the API.

[GitHub Actions](.github/workflows/ci.yml) runs on every push and pull request: server build, type check and tests; client type check, tests and production build.

## API Reference

Base URL: `http://localhost:5000/api/v1`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Get current user |
| GET | `/transactions` | List (filterable + paginated) |
| POST | `/transactions` | Create |
| PATCH | `/transactions/:id` | Update |
| DELETE | `/transactions/:id` | Delete |
| GET | `/categories` | List all categories |
| POST | `/categories` | Create custom category |
| GET | `/budgets` | List with spending totals |
| POST | `/budgets` | Set budget (upsert) |
| GET | `/recurring` | List recurring rules |
| POST | `/recurring` | Create rule |
| POST | `/import/preview` | Parse CSV, return headers + preview |
| POST | `/import/confirm` | Import with column mapping |
| GET | `/analytics/summary` | Monthly totals |
| GET | `/analytics/spending-trend` | 6-month trend |
| GET | `/analytics/category-breakdown` | Expense breakdown by category |
| GET | `/analytics/budget-status` | Budget usage with % |

## Project Structure

```
PersonalFinanceTracker/
├── client/          # Next.js 16 App Router
│   └── src/
│       ├── app/         # Pages (auth + dashboard route groups)
│       ├── components/  # UI, layout, feature components
│       ├── hooks/       # TanStack Query hooks
│       ├── lib/         # axios instance, utilities
│       ├── providers/   # QueryProvider, AuthProvider
│       └── types/       # Shared TypeScript types
└── server/          # Express API
    ├── prisma/      # Schema + migrations
    └── src/
        ├── config/       # env, database, mailer
        ├── controllers/  # Request handlers
        ├── jobs/         # node-cron recurring processor
        ├── middleware/   # auth, validate, error, rate-limit
        ├── routes/       # Express routers
        ├── services/     # Business logic
        └── validators/   # Zod schemas
```
