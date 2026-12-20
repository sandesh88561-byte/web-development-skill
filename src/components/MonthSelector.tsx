import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { formatMonthLabel, getCurrentMonthKey, shiftMonth } from '../utils/format';

interface MonthSelectorProps {
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
}

export function MonthSelector({ selectedMonth, onSelectMonth }: MonthSelectorProps) {
  const isAll = selectedMonth === 'all';
  const currentMonth = getCurrentMonthKey();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => onSelectMonth(shiftMonth(isAll ? currentMonth : selectedMonth, -1))}
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex min-w-[164px] items-center justify-center gap-2 px-3 text-sm font-semibold text-slate-900">
            <CalendarDays className="h-4 w-4 text-brand-600" />
            <span>{formatMonthLabel(selectedMonth)}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectMonth(shiftMonth(isAll ? currentMonth : selectedMonth, 1))}
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {!isAll && selectedMonth !== currentMonth && (
          <button
            type="button"
            onClick={() => onSelectMonth(currentMonth)}
            className="no-print rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            This Month
          </button>
        )}
      </div>

      <div className="no-print inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        <button
          type="button"
          onClick={() => onSelectMonth(isAll ? currentMonth : selectedMonth)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            !isAll ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Monthly View
        </button>
        <button
          type="button"
          onClick={() => onSelectMonth('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            isAll ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Time
        </button>
      </div>
    </div>
  );
}
