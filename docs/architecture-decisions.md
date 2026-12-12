# MartSync Architecture & Implementation Decisions

This document records baseline assumptions, resolved choices, and open items identified during Phase 0 and Phase 1.

## 1. Monorepo & Tooling Decisions

- **Workspace Manager:** `npm` workspaces (`apps/api`, `apps/web`, `packages/shared`) using the locally installed Node.js (`v22.20.0`) and npm (`10.9.3`), producing a single `package-lock.json`.
- **Shared Package Scope (`packages/shared`):** Strictly limited to framework-agnostic enums, API response envelopes, and shared constants/contracts. Backend Prisma models and browser-only helpers remain isolated in `apps/api` and `apps/web`.
- **Environment Loading:** A single root `.env` file (copied from `.env.example`) serves both `apps/api` (loaded via `dotenv` with `apps/api/.env` fallback) and `apps/web` (configured via Vite `envDir`). Both apps validate environment variables centrally using `zod`.

## 2. Database & Domain Decisions (Pending Phase 2 Schema Freeze)

- **Relational Engine:** PostgreSQL 16 (via local install or `docker-compose.yml`) with Prisma ORM.
- **Monetary Representation:** `DECIMAL(12, 2)` in PostgreSQL; server-side calculations never rely on browser totals or floating-point arithmetic.
- **Quantity Units:** To be confirmed prior to Phase 2 migration (`INT` for discrete retail units vs. `DECIMAL(12, 3)` if fractional/weighted grocery goods are required).
- **Transfer Lifecycle:** `REQUESTED -> DISPATCHED -> PARTIALLY_RECEIVED -> COMPLETED` (plus `REJECTED` / `CANCELLED`), avoiding an unnecessary intermediate approval stage unless explicitly requested.
- **Concurrency & FEFO Strategy:** Stock-mutating transactions will use Prisma interactive `$transaction`, `SELECT ... FOR UPDATE` row-level locks ordered deterministically (`expiry_date ASC NULLS LAST, created_at ASC, id ASC`), and PostgreSQL `CHECK` constraints prohibiting negative available stock.

## 3. Environment & Setup Assumptions

- PostgreSQL is not installed on the local machine as of Phase 1; the developer will configure PostgreSQL (local service or Docker Desktop) and populate `.env` before Phase 2 database migrations and seeding.
