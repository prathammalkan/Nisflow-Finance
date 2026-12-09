# NisFlow Finance

[![CI](https://github.com/prathammalkan/Nisflow-Finance/actions/workflows/ci.yml/badge.svg)](https://github.com/prathammalkan/Nisflow-Finance/actions/workflows/ci.yml)
[![Live Production](https://img.shields.io/badge/Live-Vercel-000000?style=flat-square&logo=vercel)](https://nisflow-finance.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-Policy-green.svg?style=flat-square)](./SECURITY.md)

> A full-stack personal financial operating system for India, built on an immutable double-entry PostgreSQL ledger, Row-Level Security across 52 tables, and deterministic tax/UPI/bank intelligence.

**Live Production:** https://nisflow-finance.vercel.app  
**Core Public Surfaces:** `/` (Overview) · `/pricing` · `/tools/tax-calculator` · `/tools/upi-limits` · `/privacy` · `/terms`

---

## Motive

Personal finance apps commonly rely on mutable balance counters (`balance = balance - amount`) that drift silently under edits, refunds, concurrent requests, or partial failures, and rarely handle India-specific workflows (UPI rail constraints, Old vs. New tax regimes, IPO allotments, EMIs, and receivables/payables with counterparties).  
**NisFlow Finance** solves this by treating personal wealth with the rigor of institutional accounting: **every balance is derived from an immutable double-entry journal ledger in PostgreSQL** backed by strict tenant isolation and deterministic calculators.

---

## What It Contains

### Application Routes (`src/app/`)
* **Public & Utility Surfaces:** Landing Overview (`/`), Pricing (`/pricing`), Indian Income Tax Calculator (`/tools/tax-calculator`), UPI Transaction Limits Guide (`/tools/upi-limits`), Legal (`/privacy`, `/terms`), Authentication (`/login`, `/register`).
* **Authenticated Workspace (`/(dashboard)/`):**
  * Core Money Flow: `dashboard`, `accounts` & `accounts/[id]`, `transactions` & `transactions/[id]`, `spending`, `recurring`, `rules`, `savings-goals`.
  * Assets & Liabilities: `investments` & `investments/[id]`, `ipos` & `ipos/[id]`, `loans`, `people` & `people/[id]`, `payables`, `receivables`.
  * Close & Reporting: `reconciliation` (Excel/CSV statement matching), `documents`, `reports`, `insights`, `tax-calculator`, `tax-records`, `settings`, `admin`.
* **API Layer (`src/app/api/`):** `chat` (AI assistant), `ai/categorize`, `ai/insights`, `finance/intelligence`, `recurring/execute` (CRON), `account/reset-data`, `account/reset-data/preview`, `account/delete`.
* **Engineering & Security Suites:** `docs/` architecture specs, `supabase/` SQL migrations, `test/` (**700** tests across **16** suites + security/IDOR suites), and `playwright/` E2E tests.

---

## Core Use Cases

1. **Multi-Account Double-Entry Bookkeeping:** Track bank wallets, cards, cash, demat accounts, and transfers where debits and credits always sum to zero.
2. **Counterparty Debt, Payables, Receivables & EMI Servicing:** Record person-to-person IOUs, partial repayments, recurring EMIs, and automated schedules.
3. **India Wealth & Tax Planning:** Track stock/fund trades, IPO applications/allotments/refunds, compare tax liabilities, and check bank/UPI transfer caps.
4. **AI-Assisted Categorization & Reconciliation:** Categorize transactions safely and import CSV/Excel bank statements with rollback protection.
5. **DPDP Data Governance:** Preview and reset workspace financial data cleanly or execute full recursive account & Storage object deletion.

---

## How It Works — Procedures & Workflows

### 1. Double-Entry Transaction & Reversal Flow
1. Authenticated client submits validated payloads (`React Hook Form` + `Zod` + `decimal.js` precision).
2. Next.js Server Action / API resolves the authenticated user via `@supabase/ssr` cookies and invokes PostgreSQL RPCs (`post_journal_entry`, `post_reversal_entry`).
3. Ledger immutability triggers block arbitrary `DELETE` or balance tampering outside authorized workflows; edits append compensating reversal entries.
4. Reconciliation checks (`reconcile_ledger_balances`) validate journal integrity against account snapshots.

### 2. Defense-in-Depth Auth, RLS & CRON Security Procedure
1. All `52` public tables enforce Row-Level Security (`owner_id = auth.uid()`).
2. `SECURITY DEFINER` RPCs revoke `EXECUTE` from `PUBLIC` and `anon` (`0` anon-callable `SECURITY DEFINER` functions verified via Supabase Security Advisors).
3. Scheduled execution (`/api/recurring/execute`) validates Bearer credentials using constant-time `crypto.timingSafeEqual`.
4. AI endpoints (`/api/chat`, `/api/ai/*`) apply Upstash Redis rate limiting (`@upstash/ratelimit`) and prompt-injection boundaries before invoking Gemini.

### 3. Self-Service Reset & DPDP Deletion Procedure
1. User calls `/api/account/reset-data/preview` to inspect affected record counts cleanly.
2. Confirmed UI confirmation triggers `/api/account/reset-data` (`reset_user_data` RPC with guarded session variable `nisflow.allow_data_reset`) or `/api/account/delete` (`delete_user_account`), recursively purging uploaded storage files (`storage-cleanup.ts`) before deleting auth records.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router) · React 19 · TypeScript 6 |
| Database & Auth | Supabase (PostgreSQL 17, RLS across 52 tables, SSR cookies via `@supabase/ssr`) |
| State & Data | Zustand · TanStack Query v5 · React Hook Form · Zod |
| Math & Exports | `decimal.js` · `exceljs` · `jspdf` · `papaparse` |
| UI & Charts | Tailwind CSS v4 · Radix UI · Framer Motion · Recharts |
| Rate Limit & AI | Upstash Redis · Google Gemini (`@google/genai`, Vercel AI SDK) |
| Testing | Node Native Test Runner (`700` tests across `16` suites) · Playwright E2E |

---

## Architecture Documentation

Detailed system specs live under [`docs/`](./docs/):

* [Architecture Overview](./docs/ARCHITECTURE.md)
* [Database Schema](./docs/DATABASE_SCHEMA.md) & [Production Schema Audit](./docs/PRODUCTION_SCHEMA_RELATION_AUDIT_2026-08-24.md)
* [Security Model](./docs/SECURITY.md) & [AI Guardrails](./docs/AI_GUARDRAILS.md)
* [Double-Entry Audit Engine](./docs/AUDIT_ENGINE.md), [Tax Engine](./docs/TAX_ENGINE.md), [UPI Engine](./docs/UPI_ENGINE.md), [Bank Engine](./docs/BANK_ENGINE.md)

---

## Local Setup & Verification Steps

```bash
git clone https://github.com/prathammalkan/Nisflow-Finance.git
cd Nisflow-Finance
npm ci
cp .env.example .env.local
```

Fill in `.env.local` using [`.env.example`](./.env.example) (**never** place `SUPABASE_SECRET_KEY`, `CRON_SECRET`, or AI keys under `NEXT_PUBLIC_*`).

```bash
# Development server
npm run dev

# Verification suite
npx eslint .
npx tsc --noEmit --incremental false
npm test
npm run build
```

---

## Security & License

* Disclosure Policy: [SECURITY.md](./SECURITY.md)
* License: [MIT](./LICENSE)
