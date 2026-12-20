import { PieChart } from 'lucide-react';
import type { CurrencyCode } from '../config/env';
import { CATEGORY_MAP, type CategoryTotal } from '../types/expense';
import { formatCurrency } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface CategoryBreakdownProps {
  totals: CategoryTotal[];
  currency: CurrencyCode;
}

export function CategoryBreakdown({ totals, currency }: CategoryBreakdownProps) {
  const grandTotal = totals.reduce((sum, t) => sum + t.amountCents, 0);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieChart className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-slate-900">Spending by Category</h2>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {formatCurrency(grandTotal, currency)}
        </span>
      </div>

      {totals.length === 0 ? (
        <p className="mt-6 text-center text-sm text-slate-400">
          No expenses logged for this period yet.
        </p>
      ) : (
        <>
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            {totals.map((item) => {
              const meta = CATEGORY_MAP[item.category];
              return (
                <div
                  key={item.category}
                  style={{
                    width: `${Math.max(item.percentage, 1)}%`,
                    backgroundColor: meta.color,
                  }}
                  title={`${meta.label}: ${formatCurrency(item.amountCents, currency)} (${item.percentage.toFixed(0)}%)`}
                  className="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                />
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {totals.map((item) => {
              const meta = CATEGORY_MAP[item.category];
              return (
                <div
                  key={item.category}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.bgClass} ${meta.textClass}`}
                    >
                      <CategoryIcon category={item.category} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {meta.shortLabel}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.count} bill{item.count === 1 ? '' : 's'} · {item.percentage.toFixed(0)}%
                      </p>
                    </div>
                  </div>
                  <span className="ml-2 text-xs font-semibold text-slate-900">
                    {formatCurrency(item.amountCents, currency)}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
