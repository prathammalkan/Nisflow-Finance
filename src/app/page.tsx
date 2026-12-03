import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  BookOpenCheck,
  Calculator,
  Database,
  Landmark,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PublicHeader, PublicFooter } from '@/components/landing/public-chrome';

export const metadata: Metadata = {
  title: 'NisFlow Finance — Double-Entry Personal Finance & Indian Tax Intelligence',
  description:
    'Take command of your Indian personal finances with a paise-precision double-entry ledger, FY2025-26 Old vs New tax comparison, RBI/NPCI UPI guard, and private AI insights.',
  alternates: {
    canonical: '/',
  },
};

const FEATURES = [
  {
    icon: BookOpenCheck,
    title: 'Paise-Precision Double-Entry Ledger',
    description:
      'Every expense, transfer, loan EMI, and settlement posts balanced debit/credit journal entries using Decimal.js—no floating-point drift.',
  },
  {
    icon: Calculator,
    title: 'FY2025-26 Indian Tax Engine',
    description:
      'Compare Old vs New tax regimes side-by-side with 80C, 80D, 80CCD(1B) NPS, Section 24(b), Section 87A rebates, and AIS/TIS reconciliation.',
  },
  {
    icon: Landmark,
    title: 'RBI & NPCI UPI Payment Guard',
    description:
      'Verify P2P, P2M, CBDT Tax (₹5L), and IPO ASBA limits across Indian banks and get ranked NEFT, RTGS, IMPS, and UPI recommendations.',
  },
  {
    icon: TrendingUp,
    title: 'Investments, IPOs, Loans & Splits',
    description:
      'Track mutual funds, equities, IPO ASBA applications, loan amortization schedules, and counterparty receivables/payables in one place.',
  },
  {
    icon: Sparkles,
    title: 'Prompt-Hardened Gemini AI Companion',
    description:
      'Ask natural-language questions about your cash flow or categorize transactions. AI proposals always require your explicit confirmation.',
  },
  {
    icon: Database,
    title: 'Full Portability & Atomic Erasure',
    description:
      'Export your entire ledger as structured JSON or executable PostgreSQL SQL anytime, or permanently purge all records and documents in one click.',
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nisflow.finance';
  const softwareAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'NisFlow Finance',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    url: siteUrl,
    description:
      'Personal double-entry finance companion built for India featuring paise-precision accounting, FY2025-26 income tax comparison, RBI/NPCI UPI limits intelligence, and Gemini AI insights.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    featureList: [
      'Double-entry accounting ledger with Decimal.js paise precision',
      'FY2025-26 Old vs New Indian Income Tax Regime Comparator',
      'RBI and NPCI UPI transaction limit and payment rail intelligence',
      'Loans, investments, IPO tracking, and counterparty bill splitting',
      'Full JSON and PostgreSQL SQL data export and atomic account deletion',
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PublicHeader activePath="/" />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Built for India • Double-Entry Ledger + Tax &amp; UPI Intelligence</span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.08]">
                Personal Finance with{' '}
                <span className="text-primary">Accountant-Grade</span> Integrity.
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
                NisFlow Finance unites a paise-precision double-entry ledger, FY2025-26 Old vs New
                income tax engine, RBI/NPCI UPI limit intelligence, and AI cash-flow insights—without
                selling your data.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/tools/tax-calculator"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                >
                  <Calculator className="h-4 w-4" />
                  <span>Try Free Tax Calculator</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Free Public Tools Strip */}
        <section className="border-b border-border/60 bg-muted/25">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Link
                href="/tools/tax-calculator"
                className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Free Public Tool
                    </span>
                    <h2 className="text-lg font-bold text-foreground">
                      FY2025-26 Old vs New Tax Calculator
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Compare tax slabs, Section 87A rebate, 80C/80D/NPS deductions, and monthly
                      in-hand pay instantly—no login required.
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </Link>

              <Link
                href="/tools/upi-limits"
                className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Free Public Tool
                    </span>
                    <h2 className="text-lg font-bold text-foreground">
                      UPI &amp; RBI/NPCI Payment Limits Checker
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Check P2P, P2M, Tax (₹5L), IPO ASBA, and UPI Lite caps and compare UPI vs
                      NEFT, RTGS, and IMPS.
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Engineered for Financial Truth
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Every rupee is accounted for with PostgreSQL Row-Level Security, immutable journal
              entries, and zero silent balance drift.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border bg-card p-6 space-y-3"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">{feature.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Security & Data Sovereignty CTA */}
        <section className="border-t border-border/60 bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="rounded-2xl border border-border bg-card p-8 sm:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <Lock className="h-4 w-4" />
                  <span>Privacy-First Architecture</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground">
                  Your Financial Data Belongs Strictly to You
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Strict per-user Supabase RLS isolation, distributed Upstash rate limiting, full
                  JSON &amp; SQL backups, and permanent account erasure. Read our{' '}
                  <Link href="/privacy" className="text-foreground underline underline-offset-4">
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link href="/terms" className="text-foreground underline underline-offset-4">
                    Terms &amp; Conditions
                  </Link>
                  .
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-95 transition-opacity"
                >
                  <span>Start Tracking Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareAppJsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  );
}
