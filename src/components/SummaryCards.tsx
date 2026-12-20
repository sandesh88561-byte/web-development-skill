import { Receipt, Users, ShoppingBasket, CheckCircle2, ArrowRightLeft } from 'lucide-react';
import type { CurrencyCode } from '../config/env';
import type { Expense, TransferSuggestion } from '../types/expense';
import { formatCurrency } from '../utils/format';

interface SummaryCardsProps {
  expenses: Expense[];
  roommateCount: number;
  transfers: TransferSuggestion[];
  currency: CurrencyCode;
}

export function SummaryCards({
  expenses,
  roommateCount,
  transfers,
  currency,
}: SummaryCardsProps) {
  const totalCents = expenses.reduce((sum, e) => sum + e.amountCents, 0);
  const avgPerPersonCents = roommateCount > 0 ? Math.round(totalCents / roommateCount) : 0;
  const groceriesAndWifiCents = expenses
    .filter((e) => e.category === 'groceries' || e.category === 'wifi')
    .reduce((sum, e) => sum + e.amountCents, 0);
  const utilitiesCents = expenses
    .filter((e) => e.category === 'electricity' || e.category === 'water' || e.category === 'gas')
    .reduce((sum, e) => sum + e.amountCents, 0);
  const pendingTransferTotal = transfers.reduce((sum, t) => sum + t.amountCents, 0);

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Shared Spend
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Receipt className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          {formatCurrency(totalCents, currency)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {expenses.length} bill{expenses.length === 1 ? '' : 's'} logged
        </p>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Avg Per Roommate
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Users className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          {formatCurrency(avgPerPersonCents, currency)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Across {roommateCount} roommate{roommateCount === 1 ? '' : 's'}
        </p>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Groceries & Wi-Fi
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <ShoppingBasket className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          {formatCurrency(groceriesAndWifiCents, currency)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Utilities: {formatCurrency(utilitiesCents, currency)}
        </p>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Month-End Status
          </span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              transfers.length === 0
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-amber-50 text-amber-600'
            }`}
          >
            {transfers.length === 0 ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <ArrowRightLeft className="h-4 w-4" />
            )}
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          {transfers.length === 0
            ? 'All Settled'
            : `${transfers.length} transfer${transfers.length === 1 ? '' : 's'}`}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {transfers.length === 0
            ? 'Zero balances remaining'
            : `${formatCurrency(pendingTransferTotal, currency)} to settle up`}
        </p>
      </div>
    </section>
  );
}
