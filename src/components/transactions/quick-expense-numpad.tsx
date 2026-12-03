"use client";

import { useState, useEffect, useCallback } from "react";
import { Zap, Delete, Check, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAccounts } from "@/lib/hooks/use-accounts";
import { useCategoriesByType } from "@/lib/hooks/use-categories";
import { useCreateTransaction } from "@/lib/hooks/use-transactions";
import { cn } from "@/lib/utils";

const KEYPAD_KEYS = [
  "1", "2", "3",
  "4", "5", "6",
  "7", "8", "9",
  ".", "0", "DEL",
] as const;

export function QuickExpenseNumpad() {
  const [open, setOpen] = useState(false);
  const [txType, setTxType] = useState<"expense" | "income">("expense");
  const [amountStr, setAmountStr] = useState("0");
  const [description, setDescription] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategoriesByType(txType);
  const createTx = useCreateTransaction();

  useEffect(() => {
    if (accounts.length > 0 && !selectedAccountId) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accounts, selectedAccountId]);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === selectedCategoryId)) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  const appendDigit = useCallback((key: string) => {
    setAmountStr((prev) => {
      if (key === "DEL") {
        return prev.length <= 1 ? "0" : prev.slice(0, -1);
      }
      if (key === ".") {
        if (prev.includes(".")) return prev;
        return prev + ".";
      }
      if (prev.includes(".")) {
        const [, decimals] = prev.split(".");
        if (decimals.length >= 2) return prev;
      }
      if (prev === "0") return key;
      if (prev.length >= 9) return prev;
      return prev + key;
    });
  }, []);

  const handleSubmit = async () => {
    const amount = Number(amountStr);
    if (!Number.isFinite(amount) || amount <= 0 || !selectedAccountId) return;

    const today = new Date().toISOString().split("T")[0];
    await createTx.mutateAsync({
      type: txType,
      direction: txType === "income" ? "in" : "out",
      account_id: selectedAccountId,
      category_id: selectedCategoryId || undefined,
      amount,
      date: today,
      description: description.trim() || (txType === "income" ? "Quick Income" : "Quick Expense"),
      notes: "[Quick Numpad Entry]",
    });

    setAmountStr("0");
    setDescription("");
    setOpen(false);
  };

  const parsedAmount = Number(amountStr);
  const canSubmit = Number.isFinite(parsedAmount) && parsedAmount > 0 && Boolean(selectedAccountId) && !createTx.isPending;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Quick expense numpad"
        title="Quick log expense or income"
      >
        <Zap className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Quick Log</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <Zap className="h-4 w-4 text-primary" />
              Quick Log Entry
            </DialogTitle>
            <DialogDescription>
              Tap amount, pick a category, and post straight to your double-entry ledger.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Type Switcher */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
              {(["expense", "income"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTxType(mode)}
                  className={cn(
                    "rounded-md py-1.5 text-xs font-semibold capitalize transition-colors",
                    txType === mode
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Amount Display */}
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-center">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Amount (INR)
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold tracking-tight tabular-nums">
                ₹{amountStr}
              </div>
            </div>

            {/* Account & Note */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="quick-account" className="text-[11px] font-medium text-muted-foreground">
                  Account
                </label>
                <select
                  id="quick-account"
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {accounts.length === 0 && <option value="">No active accounts</option>}
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="quick-note" className="text-[11px] font-medium text-muted-foreground">
                  Note (optional)
                </label>
                <Input
                  id="quick-note"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Coffee, metro, lunch..."
                  className="h-9 text-xs"
                  maxLength={100}
                />
              </div>
            </div>

            {/* Quick Categories */}
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {categories.slice(0, 10).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      selectedCategoryId === cat.id
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}

            {/* Tactile Numpad */}
            <div className="grid grid-cols-3 gap-2">
              {KEYPAD_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => appendDigit(k)}
                  className="flex h-11 items-center justify-center rounded-lg border border-border bg-card text-base font-semibold hover:bg-muted active:scale-[0.98] transition-all"
                  aria-label={k === "DEL" ? "Backspace" : k}
                >
                  {k === "DEL" ? <Delete className="h-4 w-4" /> : k}
                </button>
              ))}
            </div>

            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="w-full h-10 gap-2"
            >
              {createTx.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>Post {txType === "income" ? "Income" : "Expense"}</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
