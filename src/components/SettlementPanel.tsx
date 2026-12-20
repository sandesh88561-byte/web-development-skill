import {
  ArrowRight,
  CheckCircle2,
  Copy,
  History,
  Trash2,
  Sparkles,
} from 'lucide-react';
import type { CurrencyCode } from '../config/env';
import type {
  Roommate,
  RoommateBalance,
  SettlementRecord,
  TransferSuggestion,
} from '../types/expense';
import { formatCurrency, formatShortDate, getInitials } from '../utils/format';

interface SettlementPanelProps {
  householdName: string;
  selectedMonth: string;
  roommates: Roommate[];
  balances: RoommateBalance[];
  transfers: TransferSuggestion[];
  settlements: SettlementRecord[];
  currency: CurrencyCode;
  onMarkSettled: (transfer: TransferSuggestion) => void;
  onDeleteSettlement: (id: string) => void;
  onCopySummary: () => void;
}

export function SettlementPanel({
  roommates,
  transfers,
  settlements,
  currency,
  onMarkSettled,
  onDeleteSettlement,
  onCopySummary,
}: SettlementPanelProps) {
  const byId = new Map(roommates.map((r) => [r.id, r]));

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-slate-900">Who Owes Whom</h2>
        </div>

        <button
          type="button"
          onClick={onCopySummary}
          disabled={roommates.length === 0}
          className="no-print btn-ghost py-1 text-xs"
          title="Copy summary text for group chat"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>Copy Summary</span>
        </button>
      </div>

      <p className="mt-1 text-xs text-slate-500">
        Simplified into the fewest transfers needed to settle everyone up.
      </p>

      {transfers.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-6 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-emerald-900">All settled up!</p>
          <p className="mt-0.5 text-xs text-emerald-700/80">
            No pending payments remain for this period.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {transfers.map((t) => {
            const from = byId.get(t.fromId);
            const to = byId.get(t.toId);
            if (!from || !to) return null;

            return (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: from.color }}
                  >
                    {getInitials(from.name)}
                  </span>
                  <div className="flex items-center gap-1.5 text-sm">
                    <span className="font-semibold text-slate-900">{from.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-900">{to.name}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-bold text-slate-900">
                    {formatCurrency(t.amountCents, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onMarkSettled(t)}
                    className="no-print rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    Mark Paid
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {settlements.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <History className="h-3.5 w-3.5" />
            <span>Recorded Payments ({settlements.length})</span>
          </div>

          <ul className="mt-2.5 space-y-2">
            {settlements.map((s) => {
              const from = byId.get(s.fromId);
              const to = byId.get(s.toId);
              return (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800">{from?.name ?? 'Removed'}</span>
                    {' paid '}
                    <span className="font-semibold text-slate-800">{to?.name ?? 'Removed'}</span>
                    {' · '}
                    <span className="font-semibold text-emerald-700">
                      {formatCurrency(s.amountCents, currency)}
                    </span>
                    <span className="ml-1.5 text-slate-400">{formatShortDate(s.date)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSettlement(s.id)}
                    className="no-print rounded-md p-1 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"
                    title="Undo payment record"
                    aria-label="Undo payment record"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
