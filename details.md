# MartSync --- Project Requirements & Engineering Blueprint

**Student:** Yasir Ahmed\
**Roll Number:** CS-23608\
**Project:** Semester Project (BS Computer Science)\
**Purpose:** Single source of truth for Antigravity-assisted
implementation\
**Prototype target:** Seven-day rapid implementation sprint\
**Status:** Initial implementation specification

------------------------------------------------------------------------

## 1. Product overview

MartSync is a centralized, web-based multi-branch inventory, sales, and
stock-transfer management system for retail marts and superstores.

It connects multiple retail branches and central warehouses to one
shared PostgreSQL database. It gives users role- and branch-scoped
access to products, inventory, goods receipts, sales, transfers,
reports, and audit history.

The central principle is:

> One shared source of truth for products, stock, sales, and transfers,
> with branch-specific access and a complete transaction history.

The prototype must demonstrate **three sample outlets and one central
warehouse**.

## 2. Problem being addressed

Retail businesses may maintain branch records in separate billing
counters, paper registers, daybooks, or disconnected spreadsheets. This
can cause:

-   Inaccurate branch-wise stock visibility.
-   Avoidable stockouts and overstocking.
-   Expiry-related losses.
-   Untracked or unconfirmed inter-branch transfers.
-   Slow sales and cash reconciliation.

MartSync addresses these problems through centralized records,
controlled stock movements, branch-level permissions, and consolidated
reporting.

## 3. Scope and boundaries

### 3.1 In-scope prototype capabilities

1.  Authentication and role/branch authorization.
2.  Branch and central warehouse management.
3.  Central product catalogue with SKU and barcode.
4.  Categories and suppliers.
5.  Branch stock and batch-wise inventory.
6.  Goods Received Notes (GRNs), including supplier, quantities, batch
    and expiry information.
7.  POS-style sales using barcode input or product search.
8.  Manual sales entry without barcode hardware.
9.  Invoice calculations for subtotal, discount, applicable tax and
    total.
10. Cash, card and Raast/wallet payment recording.
11. Authorized CSV/Excel sales import.
12. FEFO batch selection and near-expiry visibility.
13. Branch-specific low-stock thresholds and reorder suggestions.
14. Inter-branch/warehouse transfer requests, dispatch and receiving
    confirmation, including partial receipt.
15. Executive dashboard and branch/date-filtered reports.
16. CSV and PDF exports.
17. Audit history for important actions.
18. Relevant live notifications using Socket.IO.
19. Seed/demo data for three outlets and one warehouse.
20. Responsive desktop, tablet and mobile-sized screens.

### 3.2 Explicitly out of scope for this prototype

Do not silently expand the project into these integrations:

-   Commercial accounting package integration.
-   Payment gateway processing.
-   Supplier portals.
-   Dedicated POS terminal integrations.
-   Large-scale production infrastructure.
-   Real payment processing. Payment methods are recorded, not charged.

A USB barcode scanner that types into a focused input is sufficient for
the prototype. Manual SKU/name search must always remain available.

## 4. Roles and authorization

Implement server-side authorization. Hiding a button in React is not
security.

  -----------------------------------------------------------------------
  Role                                Intended access
  ----------------------------------- -----------------------------------
  Head-Office Admin                   Manage organization-wide
                                      configuration, users, branches,
                                      products and view consolidated
                                      reports

  Branch Manager                      Manage and review permitted branch
                                      operations, stock, sales, transfers
                                      and branch reports

  Storekeeper                         Manage permitted stock receipts,
                                      batches, inventory visibility and
                                      transfer operations

  Cashier                             Create sales and invoices for the
                                      assigned branch; no system-wide
                                      administration
  -----------------------------------------------------------------------

Authorization requirements:

-   Every authenticated request must validate identity, role and branch
    scope.
-   A user assigned to a branch must not read or mutate another branch's
    records unless explicitly authorized.
-   Head-office access must be explicit, not inferred from a missing
    branch ID.
-   Never trust branch IDs, role names, prices, totals, or permissions
    supplied by the browser.
-   Validate resource ownership and branch scope in service-layer
    queries.
-   Enforce permissions on both REST endpoints and Socket.IO
    subscriptions/events.
-   Seed demo accounts with documented local-only credentials. Force
    users to configure/change demo credentials for any shared
    deployment.
-   Do not add public self-registration unless explicitly approved in a
    later requirements change.

## 5. Functional requirements

### FR-01: Authentication

-   Secure login and logout.
-   Passwords stored as strong salted hashes (prefer Argon2id; use a
    maintained implementation).
-   Short-lived access JWTs and a secure refresh strategy if refresh
    tokens are implemented.
-   Validate token issuer, audience, expiry and signing algorithm.
-   Do not store passwords or secrets in source code.
-   Protect all private API routes.
-   Return consistent authentication and authorization errors.

### FR-02: Organization, branches and users

-   Head office can create and manage branches and a central warehouse.
-   A branch has a name, code, address/contact fields as appropriate,
    status and timestamps.
-   Users have a role and explicit permitted branch scope.
-   Prevent duplicate branch codes and invalid role assignments.
-   Deactivated users/branches must not continue to perform operations.

### FR-03: Product catalogue

-   Products have unique SKU and, where provided, unique barcode.
-   Store product name, category, description/unit, selling price, cost
    price if required for authorized views, applicable tax settings,
    active status and timestamps.
-   Support product search by name, SKU and barcode.
-   Validate monetary values and quantities; use database-safe decimal
    types for money.
-   Do not duplicate product master data per branch.

### FR-04: Supplier and goods receipt

-   Maintain supplier records.
-   Create a GRN for stock received at a branch or warehouse.
-   Capture supplier, receiving location, receipt date, product,
    quantity and batch details.
-   Capture batch number and expiry date when relevant.
-   A posted GRN must increase stock and create stock-ledger entries
    atomically.
-   Prevent accidental duplicate posting. Use an explicit draft/posted
    state or equivalent safe workflow.
-   Preserve the receipt history; do not silently overwrite posted stock
    movements.

### FR-05: Inventory and stock ledger

-   Track stock separately for each location and product, and by batch
    where applicable.
-   Maintain an auditable stock movement ledger.
-   Record movement type, quantity delta, source/destination where
    relevant, reference document, actor and timestamp.
-   Define and document whether on-hand, reserved and in-transit
    quantities are separate.
-   Never allow a sale or dispatch to create negative available stock.
-   Use database transactions and safe concurrency controls.
-   Inventory balance must be reconcilable from opening/seed stock plus
    ledger movements.
-   Do not permit ordinary users to edit stock balances directly.
    Corrections should use an authorized adjustment movement with a
    reason and audit entry.

### FR-06: Sales / POS

-   Cashier can scan barcode or search product by name/SKU.
-   Support quantity changes, line removal and manual item entry only
    where authorized.
-   Calculate subtotal, discount, applicable tax and grand total on the
    server.
-   Browser-calculated totals are display hints only; server recomputes
    and validates.
-   Record payment method: cash, card, or Raast/wallet.
-   Record invoice number, branch, cashier, line items, quantities,
    prices, discount/tax amounts, total, payment details and timestamp.
-   Sale creation, payment record and stock deduction must succeed or
    fail together.
-   Use FEFO batch allocation for expiry-tracked goods.
-   Reject insufficient stock and invalid quantities.
-   Protect against duplicate submissions with an idempotency strategy
    or equivalent duplicate-request protection.
-   Provide invoice detail and printable invoice view.

### FR-07: CSV/Excel sales import

-   Provide a downloadable, documented import template.
-   Support CSV and Excel files using maintained parsers.
-   Validate file size, extension/content, headers, row count and each
    row.
-   Preview and validate before committing.
-   Return row-level errors with actionable messages.
-   Invalid rows must not create partial or corrupt sales.
-   Define import semantics clearly: whether each row is a sale line and
    how invoice grouping/payment details are represented.
-   Use transactions and duplicate/import-batch protection.
-   Never trust uploaded filenames or file paths; store temporary
    uploads safely and clean them up.

### FR-08: FEFO and expiry monitoring

-   FEFO means First Expired, First Out.
-   For expiry-tracked goods, allocate the eligible batch with the
    earliest expiry date first.
-   Exclude expired or unavailable batches from sale allocation.
-   Handle batches without expiry dates according to an explicit product
    policy; do not invent an expiry.
-   Display near-expiry and expired batches with location, product,
    batch, quantity and expiry date.
-   Make the near-expiry window configurable with a safe default
    documented in configuration.
-   A sale consuming multiple batches must create traceable batch-level
    stock movements.

### FR-09: Low-stock alerts and reorder suggestions

-   Configure a minimum stock threshold per product and branch/location.
-   Flag stock below threshold.
-   Display suggested reorder quantity using a transparent, documented
    rule.
-   Suggestions are decision support only; no automatic purchase order
    is created.
-   Show relevant alerts to authorized branch managers/storekeepers and
    head office.

### FR-10: Inter-branch stock transfers

-   A permitted branch can request stock from another branch or
    warehouse.
-   Model a clear lifecycle, for example: REQUESTED → APPROVED (if
    approval is used) → DISPATCHED → PARTIALLY_RECEIVED → COMPLETED,
    with REJECTED/CANCELLED where appropriate.
-   Avoid introducing an approval stage if it is not needed by the role
    workflow; document the chosen lifecycle.
-   Dispatch reduces source available stock and moves quantity into
    in-transit status/ledger movement atomically.
-   Receiving confirmation records actual received quantity.
-   Partial receipts must be supported; remaining quantity stays in
    transit or is resolved through an explicit short/exception workflow.
-   Do not increase destination stock before receiving confirmation.
-   Validate source/destination are different and quantities are
    positive.
-   Link request, dispatch, receipt and ledger records.
-   Record actors and timestamps for both dispatch and receipt.
-   Prevent duplicate dispatch/receipt actions.

### FR-11: Dashboard and reports

-   Head-office dashboard compares permitted branches and warehouse.
-   Branch dashboard is scoped to the user's branch.
-   Display meaningful summaries such as sales totals, payment-method
    totals, stock summaries, low-stock items, near-expiry batches and
    transfer activity.
-   Provide date and branch filters where authorized.
-   Use Recharts for clear, accessible charts.
-   All figures must come from real database queries, not hardcoded demo
    numbers.
-   Define date boundaries and timezone handling consistently.
-   Export relevant reports as CSV and PDF.
-   Exported data must respect the same authorization scope as the
    screen.

### FR-12: Audit history

-   Record important actions: authentication/security events as
    appropriate, user/role/branch changes, product changes, GRN posting,
    stock adjustments, sale creation/voiding if supported, transfer
    lifecycle changes and imports.
-   Include actor, action, entity type/id, timestamp, branch/location
    context and safe before/after metadata where appropriate.
-   Do not log passwords, JWTs, secrets, or sensitive payment
    credentials.
-   Audit records should be append-only to ordinary application users.
-   Audit listing and export must be permission-protected.

### FR-13: Live updates

-   Use Socket.IO for relevant stock, transfer and alert notifications.
-   Authenticate socket connections.
-   Authorize room membership by user and permitted branch scope.
-   Emit events only after the associated database transaction commits.
-   Treat socket messages as notifications; the database/API remains the
    source of truth.
-   Provide a refresh/re-fetch path if a client misses an event.

## 6. Technology stack

Use the proposal's stack unless a compatibility or security issue
requires a documented change.

  -----------------------------------------------------------------------
  Layer                               Technology
  ----------------------------------- -----------------------------------
  Frontend                            React + TypeScript

  Styling                             Tailwind CSS

  Backend                             Node.js + Express.js + TypeScript

  Database                            PostgreSQL

  ORM/migrations                      Prisma

  Authentication                      JWT + role-based and branch-scoped
                                      access control

  Live updates                        Socket.IO

  Excel/CSV                           ExcelJS and a maintained CSV parser

  PDF                                 PDFKit

  Charts                              Recharts

  API verification                    Postman-compatible REST collection
                                      and automated tests

  Version control                     Git/GitHub

  Packaging                           Docker / Docker Compose
  -----------------------------------------------------------------------

Use compatible, currently maintained package versions. Do not blindly
install latest prereleases. Pin dependencies through the package
lockfile.

## 7. Recommended repository architecture

First inspect the existing repository. Preserve working code and
existing conventions where reasonable. If the repository is empty or has
no established architecture, use a TypeScript monorepo:

``` text
martsync/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   └── src/
│   │       ├── config/
│   │       ├── common/
│   │       ├── middleware/
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   ├── users/
│   │       │   ├── branches/
│   │       │   ├── products/
│   │       │   ├── suppliers/
│   │       │   ├── inventory/
│   │       │   ├── goods-receipts/
│   │       │   ├── sales/
│   │       │   ├── imports/
│   │       │   ├── transfers/
│   │       │   ├── reports/
│   │       │   ├── audit/
│   │       │   └── notifications/
│   │       ├── sockets/
│   │       ├── routes/
│   │       ├── app.ts
│   │       └── server.ts
│   └── web/
│       └── src/
│           ├── app/
│           ├── components/
│           ├── features/
│           ├── layouts/
│           ├── hooks/
│           ├── lib/
│           ├── services/
│           ├── types/
│           └── styles/
├── packages/
│   └── shared/                 # Only genuinely shared types/schemas/constants
├── docs/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── README.md
└── details.md
```

This is a recommended structure, not permission to destructively replace
an existing initialized repository. Antigravity must inspect the repo
first and adapt the plan while preserving user work.

### Backend module conventions

Keep route/controller/service/repository responsibilities separate where
useful:

-   **Routes:** URL and middleware composition.
-   **Controllers:** HTTP request/response mapping; no business rules.
-   **Services:** business workflows and transaction boundaries.
-   **Repositories/data access:** Prisma queries where abstraction is
    justified.
-   **Schemas/validators:** request validation.
-   **Policies:** role and branch authorization.
-   **Tests:** unit, integration and API behavior.

Avoid needless abstraction and giant files. Keep business rules in
testable services.

### Frontend conventions

-   Feature-oriented modules.
-   Typed API client and centralized error handling.
-   Protected routes for user experience, backed by server
    authorization.
-   Reusable forms, tables, dialogs, loading/empty/error states.
-   Consistent design tokens and responsive layout.
-   Avoid putting all business logic into page components.
-   Do not hardcode API URLs or secrets.

## 8. Data model --- initial domain entities

Antigravity must produce and review an ERD/data dictionary before
finalizing Prisma schema. The following are the minimum domain concepts;
exact columns and relationships must be reasoned about and documented.

-   User
-   Role (enum or normalized permission model)
-   Branch / Location (including central warehouse type)
-   UserBranchAccess (if users can access multiple locations)
-   Category
-   Product
-   Supplier
-   GoodsReceipt
-   GoodsReceiptLine
-   InventoryBatch
-   InventoryBalance (if used as a safely maintained projection)
-   StockLedgerEntry
-   Sale / Invoice
-   SaleLine
-   Payment
-   SaleBatchAllocation
-   StockTransfer
-   StockTransferLine
-   TransferReceipt / receipt lines (or equivalent partial-receipt
    representation)
-   ImportBatch / ImportRow (for traceability)
-   AuditLog
-   Notification (optional persistence for in-app notifications)

### Data integrity requirements

-   Use foreign keys and appropriate unique constraints.
-   Use decimal/numeric database types for money; never floating-point
    arithmetic for currency.
-   Use integer/decimal quantities according to supported unit
    precision; document the choice.
-   Use UTC timestamps in storage and a consistent display timezone.
-   Add indexes for frequent filters and joins: branch/location,
    product, SKU/barcode, dates, statuses and foreign keys.
-   Use soft deletion only where justified; preserve financial and stock
    history.
-   Define stock invariants and enforce them in service logic and
    database transactions.
-   Avoid storing redundant stock totals unless their consistency
    strategy is explicit.
-   Document deletion restrictions for referenced products, branches and
    users.

## 9. Critical business invariants

These rules are non-negotiable:

1.  A sale cannot commit unless its invoice/payment records and all
    stock deductions commit together.
2.  A failed transaction must leave no partial stock or invoice changes.
3.  Available stock cannot become negative.
4.  Concurrent sales must not oversell the same stock.
5.  The server recomputes prices, discounts, taxes and totals.
6.  FEFO allocation must be deterministic and traceable to batches.
7.  A dispatched transfer reduces source availability and is represented
    as in transit.
8.  Destination stock increases only for quantities confirmed received.
9.  Partial transfer receipts must reconcile correctly.
10. A posted GRN creates stock and ledger entries exactly once.
11. Branch access is verified server-side for every resource.
12. Reports and exports apply the same permission filters as normal
    reads.
13. Audit events for a business transaction should be written
    consistently with that transaction where possible.
14. Socket events are emitted after commit, never before.
15. Import validation must prevent malformed or duplicate data from
    silently corrupting records.

Use appropriate Prisma transactions, row-level locking or atomic
conditional updates, and/or database constraints. Explain the selected
concurrency strategy in code comments and docs. Test simultaneous
stock-consuming requests.

## 10. Security, configuration and operational requirements

### Environment variables

-   Commit `.env.example` with variable names and safe placeholders
    only.
-   Keep `.env`, `.env.*` local variants, secrets, private keys,
    uploads, logs, build outputs and local database volumes out of Git.
-   Do not ignore `.env.example`.
-   Validate required environment variables at application startup with
    clear missing-variable errors.
-   Never ask the user to paste secrets into chat or source files. When
    credentials are required, ask the user to create/update the
    appropriate local `.env` file and confirm readiness.
-   Never print secrets in logs or terminal summaries.
-   Rotate any credential accidentally exposed.

Likely variables (final names must be consistent and documented):

``` dotenv
NODE_ENV=development
API_PORT=4000
WEB_ORIGIN=http://localhost:5173
DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ACCESS_TOKEN_TTL=
REFRESH_TOKEN_TTL=
LOG_LEVEL=info
```

Only include variables actually used by the implementation. Do not
invent third-party credentials that the prototype does not need. If
PostgreSQL is run through Docker Compose, document the local database
username/password and volume setup without committing real secrets.

### API and application security

-   Validate and normalize all untrusted input.
-   Use secure password hashing.
-   Configure CORS to explicit allowed origins.
-   Apply appropriate security headers, rate limits on sensitive
    endpoints and request size limits.
-   Use safe error responses; do not expose stack traces in production
    mode.
-   Use structured logs with request/correlation IDs.
-   Prevent SQL injection by using Prisma safely; never concatenate
    untrusted SQL.
-   Protect file uploads by size/type validation and safe temporary
    storage.
-   Apply authentication and authorization to REST and socket traffic.
-   Do not log credentials, tokens or sensitive data.
-   Use dependency auditing and resolve critical vulnerabilities where
    feasible.

## 11. UX and visual direction

Build a professional retail operations SaaS interface, not a generic
admin template.

Required screen groups:

-   Login.
-   Application shell with sidebar, top navigation, user/branch context.
-   Executive dashboard.
-   Branch dashboard.
-   Branch/location management.
-   User management.
-   Product catalogue and product form.
-   Supplier management.
-   Inventory overview and batch detail.
-   GRN creation/detail.
-   POS checkout and invoice detail/print.
-   Sales history and import workflow.
-   Expiry and low-stock alerts.
-   Transfer list, request, dispatch and receive flows.
-   Reports and exports.
-   Audit history.

UX standards:

-   Consistent typography, spacing, colors, buttons, tables and form
    patterns.
-   Responsive layouts for desktop, tablet and mobile.
-   Useful empty, loading, success and error states.
-   Confirmation for consequential operations.
-   Clear status labels and validation messages.
-   Accessible labels, keyboard navigation and visible focus states.
-   POS optimized for fast keyboard/barcode entry.
-   Avoid fake charts and placeholder controls in completed features.

## 12. API conventions

-   Version API routes, e.g. `/api/v1`.
-   Use consistent JSON response and error formats.
-   Validate path params, query params and request bodies.
-   Add pagination, filtering and sorting to list endpoints.
-   Return appropriate HTTP status codes.
-   Document endpoints with OpenAPI/Swagger if time permits.
-   Never rely on client-provided branch scope without server
    authorization.
-   Keep DTOs separate from Prisma database models where appropriate.

## 13. Testing and acceptance criteria

### Required test layers

-   Unit tests for FEFO allocation, totals, permissions and transfer
    state transitions.
-   Integration tests for database-backed GRN, sale, stock and transfer
    workflows.
-   API tests for authentication, authorization, validation and error
    cases.
-   Frontend smoke tests for primary user journeys where feasible.
-   Concurrency test for competing sales against limited stock.
-   Import tests for valid, invalid, duplicate and partially malformed
    files.

### Proposal success criteria

The prototype is accepted only when:

1.  A user signs in and is restricted to allowed functions and branch
    data.
2.  A cashier records a sale using barcode input or manual product
    search.
3.  Invoice totals and branch sales are correct.
4.  Stock is deducted correctly and negative stock is prevented.
5.  A storekeeper records a batch with expiry and sees near-expiry stock
    in FEFO order.
6.  A branch requests stock and dispatch/receiving users update transfer
    status.
7.  Head-office users compare the sample outlets and export sales or
    inventory reports.
8.  Three sample outlets and one central warehouse are available for
    demonstration.
9.  Core workflows have repeatable tests and seed/reset instructions.
10. No secrets or local database credentials are committed.

## 14. Seed/demo data

Create a deterministic development seed script that can be rerun safely
or reset according to documented instructions.

Seed:

-   One head-office admin.
-   Branch managers, storekeepers and cashiers with branch-scoped
    access.
-   Three retail outlets.
-   One central warehouse.
-   Product categories and a useful product catalogue.
-   Suppliers.
-   Stock batches with varied expiry dates.
-   Initial stock ledger/balances consistent with seed data.
-   A few GRNs, sales, payments and transfers to make reports
    meaningful.

Use clearly labeled fictional demo data. Document demo usernames and
local-only passwords in a safe developer-only setup guide or seed
output; never put production credentials in Git.

## 15. Git workflow --- mandatory for Antigravity

The repository is already initialized. Do not reinitialize Git,
overwrite history, change remotes, or discard user work.

Before changing files:

1.  Run `git status --short --branch`.
2.  Inspect current branch, recent commits, remotes and existing project
    structure.
3.  Identify uncommitted user changes and preserve them.
4.  Do not stage unrelated user changes.
5.  If the working tree is not clean, report the existing changes and
    isolate your work; do not commit the user's work.

For every implementation phase:

1.  Make only phase-scoped changes.
2.  Run formatting, lint, typecheck, tests and build relevant to changed
    packages.
3.  Review `git diff` and `git diff --check`.
4.  Check for secrets and generated files.
5.  Stage only intended files using explicit paths or carefully reviewed
    interactive-equivalent selection; do not blindly run `git add .`
    where unrelated files may exist.
6.  Commit with a meaningful conventional commit message.
7.  Verify the commit and `git status`.
8.  Report commit hash, files changed, tests run and known limitations.

If tests fail, fix them before committing. If blocked by missing
credentials or external services, complete all work that can be tested
locally, explain the blocker, and ask the user to configure the required
local environment. Do not create a misleading commit claiming a feature
is complete.

Suggested commit sequence:

-   `docs: add MartSync project requirements`
-   `chore: establish monorepo foundation`
-   `feat(api): add database schema and authentication`
-   `feat(web): add application shell and role-aware navigation`
-   `feat(inventory): add products and goods receipts`
-   `feat(sales): add transactional POS and sales imports`
-   `feat(inventory): add FEFO and low-stock monitoring`
-   `feat(transfers): add inter-branch transfer lifecycle`
-   `feat(reports): add dashboards exports and audit history`
-   `feat(realtime): add scoped Socket.IO notifications`
-   `test: add end-to-end workflows and demo seed`
-   `docs: finalize setup and demonstration guide`

The actual sequence may be split into smaller commits where useful.
Never combine unrelated phases into one opaque commit.

## 16. Phased implementation plan

Antigravity must implement in order and stop after each phase for
verification. Do not jump ahead or silently skip a failed phase.

### Phase 0 --- Repository audit and requirements baseline

-   Inspect existing repository, Git state, remotes and files.
-   Read this `details.md` fully.
-   Identify existing code and preserve it.
-   Propose final folder structure, package manager and scripts.
-   Record assumptions, gaps and implementation decisions in `docs/`.
-   Do not overwrite files or install dependencies until the audit is
    complete.
-   Commit the requirements baseline only if it is not already committed
    and only stage the intended file.

**Exit:** repository assessment and safe implementation plan approved by
the user.

### Phase 1 --- Monorepo foundation and developer experience

-   Establish frontend/backend workspace structure adapted to the
    existing repo.
-   Configure TypeScript, linting, formatting, scripts and shared types
    where useful.
-   Add `.gitignore`, `.env.example`, environment validation scaffolding
    and README.
-   Add Docker Compose for local PostgreSQL if appropriate.
-   Add health endpoint and frontend starter shell.
-   Verify clean install, typecheck, lint and builds.

**Exit:** reproducible local project foundation.

### Phase 2 --- Database design, migrations and authentication

-   Create ERD and data dictionary.
-   Implement Prisma schema, constraints, indexes and initial migration.
-   Implement seed data for users, roles, three branches and warehouse.
-   Implement login, password hashing, JWT validation and logout/refresh
    strategy.
-   Implement role and branch authorization middleware/policies.
-   Test cross-branch access denial and unauthenticated access.

**Exit:** secure login and enforced branch-scoped access.

### Phase 3 --- Frontend application shell and administration

-   Build professional responsive application shell.
-   Add login flow, protected routes, user context and role-aware
    navigation.
-   Build branch/location and user administration screens.
-   Connect screens to real APIs.
-   Verify direct API access is still protected.

**Exit:** users can sign in and see permitted application areas.

### Phase 4 --- Product catalogue, suppliers and goods receipts

-   Implement categories, products, SKU/barcode search and suppliers.
-   Implement GRN draft/post workflow.
-   Add batch and expiry capture.
-   Create stock ledger entries and inventory balances transactionally.
-   Build catalogue, supplier, GRN and inventory screens.
-   Test duplicate posting and invalid receipt quantities.

**Exit:** receiving stock creates traceable inventory.

### Phase 5 --- POS sales and sales imports

-   Implement barcode keyboard input and manual product search.
-   Build cart, invoice review and printable invoice.
-   Implement server-side price/tax/discount calculations.
-   Implement payment method recording.
-   Deduct batch stock with FEFO where applicable, inside a safe
    transaction.
-   Add duplicate-submit protection and concurrency safeguards.
-   Implement CSV/Excel template, preview, validation and import.
-   Test insufficient stock, invalid rows and concurrent sales.

**Exit:** complete sale-to-stock workflow with integrity guarantees.

### Phase 6 --- FEFO, expiry and low-stock monitoring

-   Implement deterministic FEFO allocation.
-   Build near-expiry/expired batch views.
-   Add branch-specific reorder thresholds and transparent suggestions.
-   Build low-stock and expiry alerts.
-   Test boundary dates, mixed batches and insufficient eligible stock.

**Exit:** expiry and replenishment indicators use real inventory data.

### Phase 7 --- Inter-branch transfers

-   Implement transfer request, dispatch, in-transit, partial receipt
    and completion.
-   Record source/destination stock ledger movements.
-   Prevent duplicate dispatch and receipt.
-   Enforce branch permissions on each lifecycle transition.
-   Build transfer screens and status history.
-   Test partial receipt and reconciliation.

**Exit:** transfer quantities reconcile from source to destination.

### Phase 8 --- Dashboards, reports, exports and audit

-   Implement real sales, payment, inventory and transfer aggregates.
-   Add branch/date filters and role-aware report scopes.
-   Add Recharts visualizations.
-   Implement CSV and PDF exports.
-   Implement audit event capture and protected audit history.
-   Verify exported totals match source queries.

**Exit:** management can compare outlets and export reliable reports.

### Phase 9 --- Socket.IO live updates

-   Authenticate socket connections.
-   Enforce branch-scoped room membership.
-   Emit stock, transfer and alert notifications only after transaction
    commit.
-   Add frontend notification handling and re-fetch behavior.
-   Test unauthorized room access and disconnected clients.

**Exit:** relevant users receive scoped live updates without treating
sockets as the source of truth.

### Phase 10 --- Integration, hardening and demonstration

-   Run full workflow tests from login through GRN, sale, transfer,
    reporting and export.
-   Test all roles and branch boundaries.
-   Test concurrency and negative-stock prevention.
-   Review environment files, `.gitignore`, dependency risks and logs.
-   Verify Docker/local setup from a clean environment.
-   Polish responsive states and accessibility.
-   Finalize README, API documentation, ERD, demo accounts and reset
    instructions.
-   Produce a concise demonstration script aligned with proposal success
    criteria.

**Exit:** repeatable, testable semester-project prototype with clean Git
history.

## 17. Definition of done for every phase

A phase is complete only when:

-   Its requirements are implemented, not merely represented by UI.
-   No unrelated existing work is lost.
-   Validation and authorization are enforced on the backend.
-   Tests cover the main success path and important failure paths.
-   Formatting, lint, typecheck and relevant build pass.
-   No secrets, generated artifacts or local data are accidentally
    staged.
-   Documentation is updated.
-   A scoped Git commit is created and verified.
-   Antigravity reports changed files, tests, commit hash, blockers and
    next phase.

## 18. Antigravity operating instructions

This file is the authoritative project specification. Before every
phase:

1.  Read `details.md` and the phase prompt.
2.  Inspect the current code and Git state; do not assume the previous
    phase was implemented exactly as expected.
3.  Identify dependencies and risks.
4.  Implement only the requested phase.
5.  Do not invent missing business rules. If a decision materially
    changes stock, financial records, authorization or transfer
    semantics, explain the options and ask the user before proceeding.
6.  Ask the user to configure required secrets in local `.env` files.
    Never ask them to paste credentials into chat.
7.  Keep `.env.example` synchronized with actual configuration.
8.  Test, review, stage only relevant files and commit.
9.  Stop and provide a phase report before proceeding.

**Do not claim production readiness solely because the application runs
locally.** Clearly distinguish implemented prototype functionality from
future enterprise hardening.
