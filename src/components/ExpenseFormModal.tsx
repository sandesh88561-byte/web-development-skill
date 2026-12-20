import { useEffect, useState, type FormEvent } from 'react';
import { X, Check } from 'lucide-react';
import { SUPPORTED_CURRENCIES, type CurrencyCode } from '../config/env';
import {
  CATEGORIES,
  type Expense,
  type ExpenseCategory,
  type Roommate,
  type SplitType,
} from '../types/expense';
import { centsToInputString, parseAmountToCents } from '../utils/calculations';
import { formatCurrency, getTodayISO } from '../utils/format';
import { validateExpenseForm, type ExpenseFormValues, type ValidationErrors } from '../utils/validation';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseFormModalProps {
  open: boolean;
  editingExpense: Expense | null;
  defaultMonth: string;
  roommates: Roommate[];
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (
    data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => void;
}

function buildDefaultDate(selectedMonth: string): string {
  const today = getTodayISO();
  if (selectedMonth === 'all' || today.startsWith(selectedMonth)) {
    return today;
  }
  return `${selectedMonth}-01`;
}

function buildInitialValues(
  editingExpense: Expense | null,
  roommates: Roommate[],
  defaultMonth: string
): ExpenseFormValues {
  if (editingExpense) {
    const exactAmounts: Record<string, string> = {};
    const percentages: Record<string, string> = {};
    for (const share of editingExpense.shares) {
      exactAmounts[share.roommateId] = centsToInputString(share.amountCents);
      if (share.percentage !== undefined) {
        percentages[share.roommateId] = String(share.percentage);
      }
    }
    return {
      title: editingExpense.title,
      amount: centsToInputString(editingExpense.amountCents),
      category: editingExpense.category,
      paidById: editingExpense.paidById,
      date: editingExpense.date,
      splitType: editingExpense.splitType,
      participantIds: [...editingExpense.participantIds],
      exactAmounts,
      percentages,
      notes: editingExpense.notes ?? '',
    };
  }

  const allIds = roommates.map((r) => r.id);
  const evenPct = allIds.length > 0 ? (100 / allIds.length).toFixed(2) : '';
  const percentages: Record<string, string> = {};
  allIds.forEach((id) => {
    percentages[id] = evenPct;
  });

  return {
    title: '',
    amount: '',
    category: 'groceries',
    paidById: roommates[0]?.id ?? '',
    date: buildDefaultDate(defaultMonth),
    splitType: 'equal',
    participantIds: allIds,
    exactAmounts: {},
    percentages,
    notes: '',
  };
}

export function ExpenseFormModal({
  open,
  editingExpense,
  defaultMonth,
  roommates,
  currency,
  onClose,
  onSave,
}: ExpenseFormModalProps) {
  const [values, setValues] = useState<ExpenseFormValues>(() =>
    buildInitialValues(editingExpense, roommates, defaultMonth)
  );
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (open) {
      setValues(buildInitialValues(editingExpense, roommates, defaultMonth));
      setErrors({});
    }
  }, [open, editingExpense, roommates, defaultMonth]);

  if (!open) return null;

  const currencySymbol = SUPPORTED_CURRENCIES[currency]?.symbol ?? '$';
  const parsedTotalCents = parseAmountToCents(values.amount);

  const toggleParticipant = (id: string) => {
    setValues((prev) => {
      const exists = prev.participantIds.includes(id);
      const nextIds = exists
        ? prev.participantIds.filter((pid) => pid !== id)
        : [...prev.participantIds, id];
      return { ...prev, participantIds: nextIds };
    });
    if (errors.participants || errors.split) {
      setErrors((prev) => ({ ...prev, participants: undefined, split: undefined }));
    }
  };

  const applyEvenSplitHelper = (mode: SplitType) => {
    if (values.participantIds.length === 0) return;

    if (mode === 'exact' && parsedTotalCents !== null) {
      const base = Math.floor(parsedTotalCents / values.participantIds.length);
      const remainder = parsedTotalCents - base * values.participantIds.length;
      const exactAmounts: Record<string, string> = {};
      values.participantIds.forEach((id, idx) => {
        exactAmounts[id] = centsToInputString(base + (idx < remainder ? 1 : 0));
      });
      setValues((prev) => ({ ...prev, exactAmounts }));
    } else if (mode === 'percentage') {
      const count = values.participantIds.length;
      const base = Math.floor((10000 / count)) / 100;
      const percentages: Record<string, string> = {};
      let used = 0;
      values.participantIds.forEach((id, idx) => {
        if (idx === count - 1) {
          percentages[id] = (100 - used).toFixed(2);
        } else {
          percentages[id] = base.toFixed(2);
          used += base;
        }
      });
      setValues((prev) => ({ ...prev, percentages }));
    }
  };

  const handleSplitTypeChange = (nextType: SplitType) => {
    setValues((prev) => ({ ...prev, splitType: nextType }));
    if (nextType === 'exact' && Object.keys(values.exactAmounts).length === 0) {
      applyEvenSplitHelper('exact');
    } else if (nextType === 'percentage' && Object.keys(values.percentages).length === 0) {
      applyEvenSplitHelper('percentage');
    }
    if (errors.split) {
      setErrors((prev) => ({ ...prev, split: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateExpenseForm(values, roommates);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    onSave(
      {
        title: values.title.trim(),
        amountCents: validation.amountCents,
        category: values.category,
        paidById: values.paidById,
        date: values.date,
        splitType: values.splitType,
        participantIds: values.participantIds,
        shares: validation.shares,
        notes: values.notes.trim() || undefined,
      },
      editingExpense?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="my-8 w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="expense-modal-title" className="text-base font-bold text-slate-900">
              {editingExpense ? 'Edit Shared Expense' : 'Log Shared Expense'}
            </h2>
            <p className="text-xs text-slate-500">
              Add groceries, Wi-Fi, or utility bills and choose how to split them.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto px-6 py-5 space-y-5">
          {/* Category pills */}
          <div>
            <label className="label">Category</label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const selected = values.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setValues((prev) => ({ ...prev, category: cat.id as ExpenseCategory }))
                    }
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                      selected
                        ? `${cat.bgClass} ${cat.textClass} ${cat.borderClass} ring-2 ring-brand-500/20`
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CategoryIcon category={cat.id} className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description + Amount */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="exp-title" className="label">
                Description
              </label>
              <input
                id="exp-title"
                type="text"
                value={values.title}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, title: e.target.value }));
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g., Weekly groceries or Fiber Wi-Fi"
                className={`input-field ${errors.title ? 'input-error' : ''}`}
                maxLength={80}
                autoFocus
              />
              {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="exp-amount" className="label">
                Amount ({currencySymbol})
              </label>
              <input
                id="exp-amount"
                type="text"
                inputMode="decimal"
                value={values.amount}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, amount: e.target.value }));
                  if (errors.amount || errors.split) {
                    setErrors((prev) => ({ ...prev, amount: undefined, split: undefined }));
                  }
                }}
                placeholder="0.00"
                className={`input-field font-semibold ${errors.amount ? 'input-error' : ''}`}
              />
              {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
            </div>
          </div>

          {/* Paid By + Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-payer" className="label">
                Paid By
              </label>
              <select
                id="exp-payer"
                value={values.paidById}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, paidById: e.target.value }));
                  if (errors.paidById) setErrors((prev) => ({ ...prev, paidById: undefined }));
                }}
                className={`input-field ${errors.paidById ? 'input-error' : ''}`}
              >
                {roommates.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              {errors.paidById && <p className="mt-1 text-xs text-rose-600">{errors.paidById}</p>}
            </div>

            <div>
              <label htmlFor="exp-date" className="label">
                Date
              </label>
              <input
                id="exp-date"
                type="date"
                value={values.date}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, date: e.target.value }));
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className={`input-field ${errors.date ? 'input-error' : ''}`}
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
            </div>
          </div>

          {/* Split Type */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="label mb-0">Split Method</label>
              {values.splitType !== 'equal' && (
                <button
                  type="button"
                  onClick={() => applyEvenSplitHelper(values.splitType)}
                  className="text-xs font-semibold text-brand-700 hover:underline"
                >
                  Auto-fill evenly
                </button>
              )}
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(
                [
                  { id: 'equal', label: 'Equal Split' },
                  { id: 'exact', label: 'Exact Amounts' },
                  { id: 'percentage', label: 'Percentages' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSplitTypeChange(opt.id)}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                    values.splitType === opt.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-2">
              {roommates.map((r) => {
                const checked = values.participantIds.includes(r.id);
                const previewEqualCents =
                  checked && parsedTotalCents !== null && values.participantIds.length > 0
                    ? Math.floor(parsedTotalCents / values.participantIds.length)
                    : 0;

                return (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
                      checked ? 'border-brand-200 bg-brand-50/40' : 'border-slate-200 bg-white opacity-70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleParticipant(r.id)}
                      className="flex flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
                          checked
                            ? 'border-brand-600 bg-brand-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="text-sm font-medium text-slate-900">{r.name}</span>
                    </button>

                    {checked && values.splitType === 'equal' && (
                      <span className="text-xs font-semibold text-slate-600">
                        {parsedTotalCents !== null
                          ? `~${formatCurrency(previewEqualCents, currency)}`
                          : 'Equal share'}
                      </span>
                    )}

                    {checked && values.splitType === 'exact' && (
                      <div className="relative w-28">
                        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                          {currencySymbol}
                        </span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={values.exactAmounts[r.id] ?? ''}
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              exactAmounts: { ...prev.exactAmounts, [r.id]: e.target.value },
                            }));
                            if (errors.split) setErrors((prev) => ({ ...prev, split: undefined }));
                          }}
                          placeholder="0.00"
                          className="input-field py-1.5 pl-7 text-right text-xs font-semibold"
                        />
                      </div>
                    )}

                    {checked && values.splitType === 'percentage' && (
                      <div className="relative w-24">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          value={values.percentages[r.id] ?? ''}
                          onChange={(e) => {
                            setValues((prev) => ({
                              ...prev,
                              percentages: { ...prev.percentages, [r.id]: e.target.value },
                            }));
                            if (errors.split) setErrors((prev) => ({ ...prev, split: undefined }));
                          }}
                          placeholder="0"
                          className="input-field py-1.5 pr-6 text-right text-xs font-semibold"
                        />
                        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                          %
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {errors.participants && (
              <p className="mt-1.5 text-xs text-rose-600">{errors.participants}</p>
            )}
            {errors.split && <p className="mt-1.5 text-xs text-rose-600">{errors.split}</p>}
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="exp-notes" className="label">
              Notes (optional)
            </label>
            <textarea
              id="exp-notes"
              rows={2}
              value={values.notes}
              onChange={(e) => setValues((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Receipt details, billing period, or why someone was excluded..."
              className="input-field resize-none"
              maxLength={240}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingExpense ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
