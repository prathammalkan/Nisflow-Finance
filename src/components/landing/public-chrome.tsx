import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export function PublicHeader({ activePath }: { activePath?: string }) {
  const navLinks = [
    { href: '/tools/tax-calculator', label: 'Tax Calculator' },
    { href: '/tools/upi-limits', label: 'UPI Limits' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/privacy', label: 'Privacy' },
    { href: '/terms', label: 'Terms' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-display text-sm font-extrabold">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold tracking-tight text-foreground leading-none">
              NisFlow
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Finance
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                activePath === item.href
                  ? 'text-foreground font-semibold'
                  : 'text-muted-foreground hover:text-foreground transition-colors'
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border/70 bg-muted/20">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground font-display text-xs font-extrabold">
                N
              </div>
              <span className="font-display text-sm font-bold text-foreground">
                NisFlow Finance
              </span>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Double-entry personal finance &amp; Indian tax intelligence software. Built for clarity,
              paise-level accounting integrity, and complete user data sovereignty.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              <span>Non-advisory record-keeping &amp; analytics software</span>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <h3 className="font-semibold text-foreground">Free Public Tools</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="/tools/tax-calculator" className="hover:text-foreground transition-colors">
                  FY2025-26 Tax Calculator
                </Link>
              </li>
              <li>
                <Link href="/tools/upi-limits" className="hover:text-foreground transition-colors">
                  UPI &amp; Payment Limits Checker
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-foreground transition-colors">
                  Pricing &amp; Plans
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground transition-colors">
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <h3 className="font-semibold text-foreground">Trust &amp; Legal</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <a href="/llms.txt" className="hover:text-foreground transition-colors">
                  llms.txt (AI Guide)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>&copy; {new Date().getFullYear()} NisFlow Finance. All rights reserved.</span>
          <span>For authoritative tax or financial advice, consult a qualified Chartered Accountant.</span>
        </div>
      </div>
    </footer>
  );
}
