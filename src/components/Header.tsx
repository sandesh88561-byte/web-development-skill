import {
  Plus,
  Settings,
  Download,
  Printer,
  Wallet,
} from 'lucide-react';
import { APP_CONFIG } from '../config/env';

interface HeaderProps {
  householdName: string;
  onAddExpense: () => void;
  onOpenSettings: () => void;
  onExportCsv: () => void;
  onPrint: () => void;
  hasRoommates: boolean;
}

export function Header({
  householdName,
  onAddExpense,
  onOpenSettings,
  onExportCsv,
  onPrint,
  hasRoommates,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900">
                {APP_CONFIG.appName}
              </h1>
              <span className="hidden rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 sm:inline-block">
                {householdName}
              </span>
            </div>
            <p className="truncate text-xs text-slate-500">
              Shared groceries, Wi-Fi & utility bills — settled fairly every month
            </p>
          </div>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            className="btn-ghost hidden sm:inline-flex"
            title="Export selected month to CSV"
          >
            <Download className="h-4 w-4" />
            <span className="hidden md:inline">Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="btn-ghost hidden sm:inline-flex"
            title="Print month-end statement"
          >
            <Printer className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-ghost"
            title="Household settings & backups"
            aria-label="Open settings"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onAddExpense}
            disabled={!hasRoommates}
            className="btn-primary whitespace-nowrap"
            title={!hasRoommates ? 'Add at least one roommate first' : 'Log a new shared expense'}
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>
    </header>
  );
}
