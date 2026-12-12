# MartSync

Centralized Multi-Branch Inventory, Sales, and Stock-Transfer Management System for retail marts and superstores.

> **Current status:** Phase 1 — Monorepo foundation, environment validation, Express API health check, and React + Tailwind starter shell. Database schema, authentication, and retail domain modules will be added in subsequent phases according to `details.md`.

## Repository Layout

```text
martsync/
├── apps/
│   ├── api/                 # Node.js + Express + TypeScript backend (/api/v1)
│   └── web/                 # React + TypeScript + Vite + Tailwind CSS frontend
├── packages/
│   └── shared/              # Shared enums, API response envelopes, and constants
├── docs/                    # Architecture decisions and upcoming ERD/API docs
├── .env.example             # Safe environment template
├── docker-compose.yml       # Local PostgreSQL 16 service
└── package.json             # npm workspaces root scripts
```

## Prerequisites

- **Node.js** `>= 22` and **npm** `>= 10`
- **PostgreSQL 16** (either installed locally or via **Docker / Docker Compose**) — required starting in Phase 2

## Local Setup

1. **Install dependencies** from the repository root:

   ```bash
   npm install
   ```

2. **Create your local `.env` file** from the template (never commit `.env`):

   ```bash
   cp .env.example .env
   ```

   Update the local PostgreSQL credentials and JWT secrets in `.env` before Phase 2.

3. **Optional — Start PostgreSQL with Docker Compose** (once Docker is installed):

   ```bash
   npm run docker:up
   ```

4. **Start development servers** (`api` on port `4000`, `web` on port `5173`):

   ```bash
   npm run dev
   ```

   Verify the API health endpoint at `http://localhost:4000/api/v1/health` and the frontend at `http://localhost:5173`.

## Available Scripts

| Script                 | Description                                                    |
| :--------------------- | :------------------------------------------------------------- |
| `npm run dev`          | Run backend API and frontend dev servers concurrently          |
| `npm run dev:api`      | Run `@martsync/api` in watch mode                              |
| `npm run dev:web`      | Run `@martsync/web` Vite dev server                            |
| `npm run build`        | Build `@martsync/shared`, `@martsync/api`, and `@martsync/web` |
| `npm run typecheck`    | Run strict TypeScript typechecking across all workspaces       |
| `npm run lint`         | Run ESLint across the repository                               |
| `npm run format`       | Format files with Prettier                                     |
| `npm run format:check` | Check Prettier formatting without modifying files              |
| `npm test`             | Run backend unit and HTTP foundation tests                     |
| `npm run docker:up`    | Start local PostgreSQL container via Docker Compose            |
| `npm run docker:down`  | Stop local PostgreSQL container                                |
