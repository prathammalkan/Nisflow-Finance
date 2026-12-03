import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { PublicHeader, PublicFooter } from '@/components/landing/public-chrome';
import { PublicUpiLimitsChecker } from '@/components/tools/public-upi-limits';
import { getRbiNpciRules } from '@/lib/finance/bank-registry';

export const metadata: Metadata = {
  title: 'UPI Transaction Limits & RBI/NPCI Payment Checker (India)',
  description:
    'Check NPCI UPI daily transaction limits for P2P, P2M, Tax Payments (₹5L), IPO/ASBA (₹5L), and UPI Lite, plus compare UPI vs NEFT vs RTGS vs IMPS.',
  alternates: {
    canonical: '/tools/upi-limits',
  },
  openGraph: {
    title: 'UPI Transaction Limits & RBI/NPCI Payment Checker | NisFlow Finance',
    description:
      'Instant NPCI UPI limit verification and ranked payment rail recommendations for Indian bank transfers.',
    url: '/tools/upi-limits',
  },
};

export default function PublicUpiLimitsPage() {
  const rules = getRbiNpciRules().slice(0, 8);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'NisFlow UPI & Payment Limits Checker',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    description:
      'Check NPCI UPI limits across P2P, merchant, tax, IPO/ASBA, and UPI Lite transactions and compare UPI, NEFT, RTGS, and IMPS.',
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PublicHeader activePath="/tools/upi-limits" />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-10">
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <span>Free Public Tool • RBI &amp; NPCI Rules</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            India UPI Limits &amp; Payment Rail Checker
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Instantly check whether a payment fits within NPCI UPI limits (P2P, merchant, CBDT/GST
            tax, IPO ASBA, UPI Lite) and see when NEFT, RTGS, or IMPS offers better settlement and
            tax documentation.
          </p>
        </div>

        <PublicUpiLimitsChecker />

        {/* Reference Table */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">
            Active RBI &amp; NPCI Payment Reference Rules
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Rule ID</th>
                  <th className="px-4 py-3 font-semibold">Limit / Value</th>
                  <th className="px-4 py-3 font-semibold">Authority</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {rules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">{rule.id}</td>
                    <td className="px-4 py-3 font-semibold font-tabular-nums text-foreground">
                      {typeof rule.value === 'number'
                        ? `₹${rule.value.toLocaleString('en-IN')}`
                        : String(rule.value)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{rule.source.authority}</td>
                    <td className="px-4 py-3 text-muted-foreground">{rule.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-2xl border border-primary/25 bg-primary/5 p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-foreground">
              Automatic UPI &amp; Bank Reconciliation in NisFlow
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl">
              Track every UPI, NEFT, IMPS, and credit card payment inside an immutable double-entry
              ledger with built-in transaction risk guards.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-95 transition-opacity"
          >
            <span>Create Free Account</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
          <p>
            Limits are sourced from published NPCI/RBI circulars. Individual banks may impose lower
            daily or cooling-period caps (e.g., first 24 hours after UPI registration). Verify with
            your issuing bank before large transfers.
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
