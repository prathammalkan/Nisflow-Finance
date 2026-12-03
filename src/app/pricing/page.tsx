import Link from 'next/link';
import type { Metadata } from 'next';
import { Check, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicHeader, PublicFooter } from '@/components/landing/public-chrome';

export const metadata: Metadata = {
  title: 'Pricing & Plans',
  description:
    'Transparent plans for NisFlow Finance — start free with double-entry accounting & FY2025-26 tax tools, or upgrade to NisFlow Pro for unlimited AI companion, Tax Radar, and CA exports.',
  alternates: { canonical: '/pricing' },
};

const plans = [
  {
    name: 'Personal',
    price: '₹0',
    cadence: 'forever',
    badge: 'Free Core Ledger',
    description: 'Everything you need for daily cashflow, bank accounts, and accurate double-entry tracking.',
    cta: 'Start Free',
    href: '/register',
    featured: false,
    features: [
      'Unlimited bank, cash & UPI accounts',
      'Paise-precision double-entry ledger',
      'FY2025-26 Old vs New Tax Calculator',
      'NPCI & RBI UPI Limit Checker',
      'Bill splitting, loans & recurring rules',
      'Full JSON/CSV export & instant account erasure',
    ],
  },
  {
    name: 'NisFlow Pro',
    price: '₹299',
    cadence: '/month (or ₹2,499/yr)',
    badge: 'Most Popular',
    description: 'Built for Indian investors, salaried taxpayers, and founders who want automated AI & tax clarity.',
    cta: 'Join Pro Waitlist / Sign Up',
    href: '/register',
    featured: true,
    features: [
      'Everything in Personal Free',
      'AI Companion & Smart Auto-Categorization',
      'Tax Radar & Advance Tax shortfall alerts',
      'AIS / TIS reconciliation & tax-saving insights',
      'IPO allotment, XIRR & multi-asset portfolio reports',
      'Priority bank statement CSV/PDF reconciliation',
    ],
  },
  {
    name: 'Family & CA Vault',
    price: '₹799',
    cadence: '/month',
    badge: 'Coming Next',
    description: 'Shared household visibility and read-only Chartered Accountant audit links during filing season.',
    cta: 'Get Early Access',
    href: '/register',
    featured: false,
    features: [
      'Everything in NisFlow Pro (up to 4 members)',
      'Read-only CA tax-season statement packs',
      'Dedicated document vault for receipts & Form 16',
      'Consolidated household net-worth & liability ledger',
    ],
  },
];

const pricingFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is NisFlow Finance free to start?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. The Personal plan is ₹0 forever and includes double-entry accounting, accounts, loans, recurring rules, and the FY2025-26 tax & UPI calculators.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I export or delete all of my financial records anytime?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. You can export your data to JSON/CSV/PDF or permanently delete your account, ledger entries, and uploaded documents at any time.',
      },
    },
  ],
};

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(pricingFaqJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <PublicHeader activePath="/pricing" />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Simple, Honest INR Pricing</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Zero ads. Zero data selling. Pick your clarity tier.
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Your double-entry ledger stays free forever. Upgrade only when you want higher Gemini AI
              intelligence quotas, automated Tax Radar alerts, and CA-ready reporting packs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={
                  plan.featured
                    ? 'relative flex flex-col justify-between rounded-2xl border-2 border-primary bg-card p-6 sm:p-8 shadow-lg'
                    : 'flex flex-col justify-between rounded-2xl border border-border bg-card p-6 sm:p-8'
                }
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold">{plan.name}</h2>
                    <span
                      className={
                        plan.featured
                          ? 'rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground'
                          : 'rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground'
                      }
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold tracking-tight">
                      {plan.price}
                    </span>
                    <span className="text-xs text-muted-foreground">{plan.cadence}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {plan.description}
                  </p>

                  <ul className="space-y-2.5 pt-2">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <Link
                    href={plan.href}
                    className={
                      plan.featured
                        ? 'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95 transition-opacity'
                        : 'inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors'
                    }
                  >
                    <span>{plan.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/20 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold">Full Data Sovereignty Guarantee</p>
                <p className="text-xs text-muted-foreground">
                  Every plan includes row-level security isolation, zero third-party ad tracking, and one-click export or erasure.
                </p>
              </div>
            </div>
            <Link href="/privacy" className="text-xs font-semibold text-primary hover:underline shrink-0">
              Read Privacy Policy →
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
