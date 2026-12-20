import { useMemo, useState } from 'react';
import {
  Search,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Plus,
  ReceiptText,
} from 'lucide-react';
import type { CurrencyCode } from '../config/env';
import {
  CATEGORIES,
  CATEGORY_MAP,
  type Expense,
  type ExpenseCategory,
  type Roommate,
} from '../types/expense';
import { formatCurrency, formatShortDate } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseListProps {
  expenses: Expense[];
  roommates: Roommate[];
  currency: CurrencyCode;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onAddNew: () => void;
}

type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export function ExpenseList({
  expenses,
  roommates,
  currency,
  onEdit,
  onDelete,
  onAddNew,
}: ExpenseListProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>('all');
  const [payerFilter, setPayerFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  const roommateById = useMemo(
    () => new Map(roommates.map((r) => [r.id, r])),
    [roommates]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
        if (payerFilter !== 'all' && e.paidById !== payerFilter) return false;
        if (q) {
          const payerName = roommateById.get(e.paidById)?.name.toLowerCase() ?? '';
          const catLabel = CATEGORY_MAP[e.category].label.toLowerCase();
          return (
            e.title.toLowerCase().includes(q) ||
            (e.notes?.toLowerCase().includes(q) ?? false) ||
            payerName.includes(q) ||
            catLabel.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date-asc') return a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
        if (sortBy === 'amount-desc') return b.amountCents - a.amountCents;
        if (sortBy === 'amount-asc') return a.amountCents - b.amountCents;
        return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
      });
  }, [expenses, categoryFilter, payerFilter, query, sortBy, roommateById]);

  const hasFilters = query.trim() !== '' || categoryFilter !== 'all' || payerFilter !== 'all';

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-slate-900">Shared Expenses</h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {filtered.length}
            {filtered.length !== expenses.length ? ` / ${expenses.length}` : ''}
          </span>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          disabled={roommates.length === 0}
          className="no-print btn-secondary py-1.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Log Bill</span>
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="no-print mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bills or notes..."
            className="input-field py-2 pl-9 text-xs"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as ExpenseCategory | 'all')}
          className="input-field py-2 text-xs"
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={payerFilter}
          onChange={(e) => setPayerFilter(e.target.value)}
          className="input-field py-2 text-xs"
          aria-label="Filter by payer"
        >
          <option value="all">Paid by Anyone</option>
          {roommates.map((r) => (
            <option key={r.id} value={r.id}>
              Paid by {r.name}
            </option>
          ))}
        </select>

        <div className="relative">
          <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="input-field py-2 pl-9 text-xs"
            aria-label="Sort expenses"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>
      </div>

      {hasFilters && (
        <div className="no-print mt-2.5 flex items-center justify-between text-xs text-slate-500">
          <span>Showing filtered results</span>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategoryFilter('all');
              setPayerFilter('all');
            }}
            className="font-semibold text-brand-700 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            {expenses.length === 0 ? 'No expenses logged yet for this period' : 'No matching expenses'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {expenses.length === 0
              ? 'Log groceries, Wi-Fi, electricity, or water bills to calculate month-end splits.'
              : 'Try adjusting your search or filter selections.'}
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {filtered.map((exp) => {
            const cat = CATEGORY_MAP[exp.category];
            const payer = roommateById.get(exp.paidById);
            const splitSummary =
              exp.splitType === 'equal'
                ? exp.shares.length === roommates.length
                  ? 'Split equally'
                  : `Equal (${exp.shares.length} of ${roommates.length})`
                : exp.splitType === 'percentage'
                  ? 'Custom %'
                  : 'Exact amounts';

            return (
              <li
                key={exp.id}
                className="group flex flex-col gap-3 py-3.5 transition sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${cat.bgClass} ${cat.textClass} ${cat.borderClass}`}
                  >
                    <CategoryIcon category={exp.category} className="h-4.5 w-4.5" />
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">{exp.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${cat.bgClass} ${cat.textClass}`}
                      >
                        {cat.shortLabel}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Paid by{' '}
                      <span className="font-semibold text-slate-700">
                        {payer?.name ?? 'Unknown'}
                      </span>{' '}
                      · {formatShortDate(exp.date)} · {splitSummary}
                    </p>

                    {exp.notes && (
                      <p className="mt-1 text-xs italic text-slate-400">{exp.notes}</p>
                    )}

                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {exp.shares.map((share) => {
                        const member = roommateById.get(share.roommateId);
                        if (!member) return null;
                        return (
                          <span
                            key={share.roommateId}
                            className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600"
                          >
                            {member.name}: {formatCurrency(share.amountCents, currency)}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5">
                  <span className="text-base font-bold text-slate-900">
                    {formatCurrency(exp.amountCents, currency)}
                  </span>

                  <div className="no-print flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(exp)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      title="Edit expense"
                      aria-label={`Edit ${exp.title}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(exp)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="Delete expense"
                      aria-label={`Delete ${exp.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
