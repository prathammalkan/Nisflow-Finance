'use client';

import { useMemo, useState } from 'react';
import Decimal from 'decimal.js';
import { CheckCircle2, Calculator } from 'lucide-react';
import {
  compareRegimesV2,
  CURRENT_FY,
  CURRENT_AY,
  type TaxCalculationResult,
} from '@/lib/finance/tax-engine-v2';
import { formatINR } from '@/lib/finance/money';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

function toSafeDecimal(value: string): Decimal {
  const num = parseFloat(value);
  if (Number.isNaN(num) || num < 0) return new Decimal(0);
  return new Decimal(num);
}

function RegimeCard({
  result,
  isRecommended,
}: {
  result: TaxCalculationResult;
  isRecommended: boolean;
}) {
  const rows = [
    { label: 'Gross Annual Income', value: formatINR(result.grossIncome) },
    { label: 'Standard Deduction', value: formatINR(result.standardDeduction) },
    {
      label: 'Chapter VI-A & Other Deductions',
      value: formatINR(result.totalDeductions.minus(result.standardDeduction)),
    },
    { label: 'Net Taxable Income', value: formatINR(result.taxableIncome), bold: true },
    { label: 'Income Tax on Slabs', value: formatINR(result.taxOnSlabs) },
    { label: 'Section 87A Rebate', value: `-${formatINR(result.rebate87A)}` },
    { label: 'Surcharge', value: formatINR(result.surcharge) },
    { label: 'Health & Education Cess (4%)', value: formatINR(result.cess) },
    { label: 'Total Estimated Tax', value: formatINR(result.totalTax), bold: true, highlight: true },
    { label: 'Effective Tax Rate', value: `${result.effectiveRate.toFixed(2)}%` },
    { label: 'Est. Monthly In-Hand', value: formatINR(result.inHandMonthly), bold: true },
  ];

  return (
    <div
      className={cn(
        'rounded-2xl border-2 bg-card overflow-hidden transition-shadow',
        isRecommended ? 'border-emerald-500 shadow-md' : 'border-border'
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between px-5 py-3.5 text-sm font-bold',
          isRecommended ? 'bg-emerald-600 text-white' : 'bg-muted text-foreground'
        )}
      >
        <span>{result.regime === 'old' ? 'Old Tax Regime' : 'New Tax Regime'}</span>
        {isRecommended && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Recommended
          </span>
        )}
      </div>

      <div className="divide-y divide-border/70">
        {rows.map((row) => (
          <div
            key={row.label}
            className={cn(
              'flex items-center justify-between px-5 py-2.5 text-xs sm:text-sm',
              row.highlight && 'bg-muted/30'
            )}
          >
            <span className={cn('text-muted-foreground', row.bold && 'font-semibold text-foreground')}>
              {row.label}
            </span>
            <span
              className={cn(
                'font-tabular-nums font-medium',
                row.bold && 'font-bold text-foreground',
                row.highlight && isRecommended && 'text-emerald-600 dark:text-emerald-400'
              )}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicTaxCalculator() {
  const [grossIncome, setGrossIncome] = useState('1500000');
  const [deduction80C, setDeduction80C] = useState('150000');
  const [deduction80D, setDeduction80D] = useState('25000');
  const [hra, setHra] = useState('0');
  const [nps, setNps] = useState('50000');
  const [homeLoanInterest, setHomeLoanInterest] = useState('0');

  const comparison = useMemo(() => {
    const gross = toSafeDecimal(grossIncome);
    return compareRegimesV2(
      {
        grossIncome: gross,
        deduction80C: toSafeDecimal(deduction80C),
        deduction80D: toSafeDecimal(deduction80D),
        hra: toSafeDecimal(hra),
        deduction80CCD1B: toSafeDecimal(nps),
        homeLoanInterest24B: toSafeDecimal(homeLoanInterest),
      },
      CURRENT_FY
    );
  }, [grossIncome, deduction80C, deduction80D, hra, nps, homeLoanInterest]);

  const presets = [
    { label: '₹10L CTC', value: '1000000' },
    { label: '₹15L CTC', value: '1500000' },
    { label: '₹24L CTC', value: '2400000' },
    { label: '₹40L CTC', value: '4000000' },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Calculator className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {CURRENT_FY} ({CURRENT_AY}) Inputs
              </h2>
              <p className="text-xs text-muted-foreground">
                Standard deduction ₹75,000 (New) / ₹50,000 (Old) applied automatically.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setGrossIncome(preset.value)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  grossIncome === preset.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground'
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="tax-gross">Gross Annual Income (₹)</Label>
            <Input
              id="tax-gross"
              type="number"
              min="0"
              value={grossIncome}
              onChange={(e) => setGrossIncome(e.target.value)}
              placeholder="e.g. 1500000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tax-80c">Section 80C (max ₹1,50,000)</Label>
            <Input
              id="tax-80c"
              type="number"
              min="0"
              max="150000"
              value={deduction80C}
              onChange={(e) => setDeduction80C(e.target.value)}
              placeholder="PPF, ELSS, EPF, LIC"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tax-80d">Section 80D Health Insurance (₹)</Label>
            <Input
              id="tax-80d"
              type="number"
              min="0"
              value={deduction80D}
              onChange={(e) => setDeduction80D(e.target.value)}
              placeholder="e.g. 25000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tax-hra">HRA Exemption (Old Regime, ₹)</Label>
            <Input
              id="tax-hra"
              type="number"
              min="0"
              value={hra}
              onChange={(e) => setHra(e.target.value)}
              placeholder="e.g. 120000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tax-nps">NPS 80CCD(1B) (max ₹50,000)</Label>
            <Input
              id="tax-nps"
              type="number"
              min="0"
              max="50000"
              value={nps}
              onChange={(e) => setNps(e.target.value)}
              placeholder="e.g. 50000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tax-24b">Home Loan Interest 24(b) (max ₹2,00,000)</Label>
            <Input
              id="tax-24b"
              type="number"
              min="0"
              max="200000"
              value={homeLoanInterest}
              onChange={(e) => setHomeLoanInterest(e.target.value)}
              placeholder="e.g. 200000"
            />
          </div>
        </div>
      </div>

      {/* Verdict Banner */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            {CURRENT_FY} Regime Verdict
          </p>
          <p className="text-lg font-bold text-foreground">
            {comparison.recommended === 'new' ? 'New Tax Regime' : 'Old Tax Regime'} saves you{' '}
            <span className="text-emerald-600 dark:text-emerald-400 font-tabular-nums">
              {formatINR(comparison.savings)}
            </span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground max-w-sm">
          Calculated using Decimal.js paise precision with Budget 2025-26 slabs and Section 87A rebate.
        </p>
      </div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RegimeCard result={comparison.new} isRecommended={comparison.recommended === 'new'} />
        <RegimeCard result={comparison.old} isRecommended={comparison.recommended === 'old'} />
      </div>
    </div>
  );
}
