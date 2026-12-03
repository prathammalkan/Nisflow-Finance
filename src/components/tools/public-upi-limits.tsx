'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Landmark } from 'lucide-react';
import {
  canPayViaUPI,
  recommendPaymentMethod,
  type PaymentCategory,
} from '@/lib/finance/upi-engine';
import { findBank, getAllBankIds } from '@/lib/finance/bank-registry';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type UpiCategory = 'p2p' | 'p2m' | 'tax' | 'ipo' | 'lite';

const CATEGORY_OPTIONS: Array<{ value: UpiCategory; label: string; paymentCategory: PaymentCategory }> = [
  { value: 'p2p', label: 'Person-to-Person (P2P)', paymentCategory: 'personal_transfer' },
  { value: 'p2m', label: 'Merchant Payment (P2M)', paymentCategory: 'merchant_payment' },
  { value: 'tax', label: 'Tax Payment (CBDT / GST)', paymentCategory: 'tax_payment' },
  { value: 'ipo', label: 'IPO / ASBA Mandate', paymentCategory: 'ipo_application' },
  { value: 'lite', label: 'UPI Lite (Offline Wallet)', paymentCategory: 'merchant_payment' },
];

export function PublicUpiLimitsChecker() {
  const [amountStr, setAmountStr] = useState('75000');
  const [category, setCategory] = useState<UpiCategory>('p2p');
  const [bankId, setBankId] = useState<string>('HDFC');

  const banks = useMemo(() => {
    return getAllBankIds()
      .map((id) => findBank(id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
  }, []);

  const amount = useMemo(() => {
    const parsed = Number(amountStr);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [amountStr]);

  const upiResult = useMemo(() => {
    return canPayViaUPI({
      amount: amount || 1,
      category,
      bankId: bankId || undefined,
    });
  }, [amount, category, bankId]);

  const rankings = useMemo(() => {
    const selected = CATEGORY_OPTIONS.find((c) => c.value === category);
    return recommendPaymentMethod({
      amount: amount || 1000,
      category: selected?.paymentCategory || 'personal_transfer',
      bankId: bankId || undefined,
    }).slice(0, 4);
  }, [amount, category, bankId]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Landmark className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Check UPI Eligibility &amp; Best Rail</h2>
            <p className="text-xs text-muted-foreground">
              Verify NPCI category limits and bank-specific guidance before initiating high-value transfers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="upi-amount">Transfer Amount (₹)</Label>
            <Input
              id="upi-amount"
              type="number"
              min="1"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="e.g. 75000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="upi-category">UPI Category</Label>
            <select
              id="upi-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as UpiCategory)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="upi-bank">Bank (Optional)</Label>
            <select
              id="upi-bank"
              value={bankId}
              onChange={(e) => setBankId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">NPCI Default (All Banks)</option>
              {banks.map((b) => (
                <option key={b.bankId} value={b.bankId}>
                  {b.name} ({b.shortName})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Answer Banner */}
      <div
        className={cn(
          'rounded-2xl border p-5 space-y-2',
          upiResult.canPay
            ? 'border-emerald-500/30 bg-emerald-500/10'
            : 'border-amber-500/30 bg-amber-500/10'
        )}
      >
        <div className="flex items-center gap-2 font-bold text-foreground">
          {upiResult.canPay ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          )}
          <span>{upiResult.limitType}</span>
        </div>
        <p className="text-sm text-foreground">{upiResult.answer}</p>
        {upiResult.caveats.length > 0 && (
          <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground pt-1">
            {upiResult.caveats.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}
        <p className="text-[11px] text-muted-foreground pt-1">{upiResult.sourceAttribution}</p>
      </div>

      {/* Recommended Payment Rails */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-foreground">
          Ranked Payment Rails for ₹{(amount || 1000).toLocaleString('en-IN')}
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rankings.map((item) => (
            <div key={item.method} className="rounded-xl border border-border bg-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                    #{item.rank}
                  </span>
                  <span className="font-semibold text-sm text-foreground">{item.method}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  Audit trail: <strong className="text-foreground">{item.profile.documentationQuality}</strong>
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
