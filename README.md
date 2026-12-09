# NisFlow Finance

[![CI](https://github.com/prathammalkan/Nisflow-Finance/actions/workflows/ci.yml/badge.svg)](https://github.com/prathammalkan/Nisflow-Finance/actions/workflows/ci.yml)
[![Live Production](https://img.shields.io/badge/Live-Vercel-000000?style=flat-square&logo=vercel)](https://nisflow-finance.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-Policy-green.svg?style=flat-square)](./SECURITY.md)

> A full-stack personal financial operating system for India, built on an immutable double-entry PostgreSQL ledger, Row-Level Security across 52 tables, and deterministic tax/UPI/bank intelligence.

**Live Production:** https://nisflow-finance.vercel.app  
**Core Public Surfaces:** `/` (Overview) · `/pricing` · `/tools/tax-calculator` · `/tools/upi-limits` · `/privacy` · `/terms`

---

## Architecture & Engineering Highlights

* **Immutable Double-Entry Ledger Engine:** Journal entries, reversal entries, account provisioning, and reconciliation run through PostgreSQL RPCs (`post_journal_entry`, `post_reversal_entry`, `reconcile_ledger_balances`) using `decimal.js` precision.
* **Defense-in-Depth Database Security:**
  * Row-Level Security (`RLS`) enabled on all `52` tables in `public` (`owner_id = auth.uid()`).
  * `SECURITY DEFINER` RPCs revoked from `PUBLIC` and `anon`, verified via Supabase Security Advisors (`0` anon executable `SECURITY DEFINER` functions).
  * Timing-safe Bearer token verification (`crypto.timingSafeEqual`) on CRON execution routes.
* **Distributed Rate Limiting & AI Guardrails:** Upstash Redis rate limiting (`@upstash/ratelimit`) protects AI insight and intelligence endpoints against abuse and prompt injection.
* **DPDP Privacy & Data Controls:** Self-service user data reset (`reset_user_data`), complete recursive Supabase Storage object cleanup (`storage-cleanup.ts`), and account deletion (`delete_user_account`).
* **Public SSR SEO / AEO Tools:** Server-rendered landing page, transparent pricing, interactive Indian Income Tax regime calculator, UPI transaction limits guide, dynamic `sitemap.ts`, `robots.ts`, and `llms.txt`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router) · React 19 · TypeScript 6 |
| Database & Auth | Supabase (PostgreSQL 17, RLS, SSR cookies via `@supabase/ssr`) |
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

## Local Setup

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

* Security disclosure guidelines: [SECURITY.md](./SECURITY.md)
* License: [MIT](./LICENSE)
