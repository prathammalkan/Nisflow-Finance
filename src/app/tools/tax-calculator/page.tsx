import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { PublicHeader, PublicFooter } from '@/components/landing/public-chrome';
import { PublicTaxCalculator } from '@/components/tools/public-tax-calculator';
import { CURRENT_AY, CURRENT_FY } from '@/lib/finance/tax-engine-v2';

export const metadata: Metadata = {
  title: `India Income Tax Calculator (${CURRENT_FY} / ${CURRENT_AY}) — Old vs New Regime`,
  description:
    'Free Old vs New Income Tax Regime calculator for FY2025-26 (AY2026-27) with Budget 2025 slabs, ₹75,000 standard deduction, Section 87A rebate, 80C, 80D, HRA, NPS, and 4% cess.',
  alternates: {
    canonical: '/tools/tax-calculator',
  },
  openGraph: {
    title: `India Income Tax Calculator (${CURRENT_FY}) — Old vs New Regime | NisFlow Finance`,
    description:
      'Compare Old and New Income Tax Regimes for FY2025-26 side by side with exact slab, rebate, surcharge, and monthly in-hand breakdown.',
    url: '/tools/tax-calculator',
  },
};

export default function PublicTaxCalculatorPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `NisFlow India Income Tax Calculator (${CURRENT_FY})`,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    description:
      'Compare Indian Old vs New Income Tax Regimes for FY2025-26 including Section 80C, 80D, 80CCD(1B), HRA, Section 24(b), and Section 87A rebate.',
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PublicHeader activePath="/tools/tax-calculator" />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-10">
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <span>Free Public Tool • {CURRENT_FY} ({CURRENT_AY})</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Old vs New Income Tax Calculator ({CURRENT_FY})
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Compare your Indian income tax liability across the restructured New Tax Regime and the
            deduction-backed Old Tax Regime. Powered by NisFlow&apos;s versioned Decimal.js tax engine.
          </p>
        </div>

        <PublicTaxCalculator />

        {/* CTA */}
        <section className="rounded-2xl border border-primary/25 bg-primary/5 p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-foreground">
              Track TDS, Advance Tax &amp; AIS/TIS All Year
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl">
              Create a free NisFlow Finance account to connect your tax records with your double-entry
              ledger, 80C/80D investments, and advance tax schedule.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-95 transition-opacity"
          >
            <span>Start Free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {/* Disclaimer */}
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
          <p>
            Tax figures are informational estimates based on Income Tax Act, 1961 and Finance Act
            slabs configured in NisFlow Finance. Consult a qualified Chartered Accountant before
            filing your ITR.
          </p>
        </div>
      </main>

      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  );
}
