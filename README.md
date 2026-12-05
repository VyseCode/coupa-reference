# Coupa Spend Workspace Reference

A local, fictional procurement and spend-management reference built with Next.js, React, TypeScript, Tailwind CSS, MongoDB/Mongoose, and Zod. The interface borrows common enterprise spend-workspace patterns; all names, suppliers, sourcing events, and monetary amounts are invented.

## Run locally

Requirements: Node.js 20.9+, npm, and a local MongoDB server. Start MongoDB, then from this folder:

```sh
cp .env.example .env.local
npm install
npm run seed
npm run dev
```

Open http://127.0.0.1:4049. The default database is `coupa_ref` at `mongodb://127.0.0.1:27017/coupa_ref`. Change `MONGODB_URI` in `.env.local` to use another local MongoDB URI. The app binds to loopback only.

The production server also binds to `127.0.0.1:4049`:

```sh
npm run build
npm run start
```

## Demo workflows

- Create, submit, approve, return for changes, resubmit, and cancel purchase requests.
- Create purchase orders only from approved requisitions, then mark them received or closed.
- Browse and manage fictional supplier profiles and catalog products.
- Review invoice metadata, assign reviewers, compare invoice amounts with PO totals, and set local review states.
- Create budgets, assign owners, monitor availability, and prevent approvals that exceed the selected allocation.
- Search and filter workspace lists, export visible record sets as CSV, and review a persisted audit trail.
- Explore illustrative sourcing events and department spend analytics.

Every mutation is validated at the API boundary and persisted to MongoDB. API routes are under `/api`: `/api/dashboard`, `/api/suppliers`, `/api/catalog`, `/api/requisitions`, `/api/purchase-orders`, `/api/invoices`, `/api/budgets`, `/api/approvals`, `/api/audit`, and `/api/health`. Search uses `q`; list filters accept `status`, `department`, `category`, `page`, and `limit`.

## Data and seed behavior

Models, Zod schemas, business services, route handlers, and TS fixtures are separated under `models/`, `lib/`, `services/`, `app/api/`, and `scripts/`. Run `npm run seed` any time to upsert the source-controlled demo fixtures. Seeding uses `$setOnInsert`: it is repeatable and does not overwrite existing records or delete database data.

## Demo limits

This app is not affiliated with or connected to Coupa. It has no authentication or external supplier integrations. It does not submit real purchase orders, initiate payments, connect to banking systems, or provide financial advice. Invoice statuses and procurement decisions are local simulations. Do not enter real supplier, payment, personal, or confidential business data.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run seed
```
