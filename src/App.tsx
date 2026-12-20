import { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { ConfirmModal } from './components/ConfirmModal';
import { ExpenseFormModal } from './components/ExpenseFormModal';
import { ExpenseList } from './components/ExpenseList';
import { Header } from './components/Header';
import { MonthSelector } from './components/MonthSelector';
import { RoommatePanel } from './components/RoommatePanel';
import { SettlementPanel } from './components/SettlementPanel';
import { SettingsModal } from './components/SettingsModal';
import { SummaryCards } from './components/SummaryCards';
import { ToastContainer } from './components/Toast';
import { useExpenseStore } from './hooks/useExpenseStore';
import type { Expense, TransferSuggestion } from './types/expense';
import {
  calculateCategoryTotals,
  calculateRoommateBalances,
  getMonthKey,
  simplifyDebts,
} from './utils/calculations';
import { buildSettlementSummaryText, exportExpensesToCsv, exportStateToJson } from './utils/export';
import { getCurrentMonthKey } from './utils/format';

export function App() {
  const {
    state,
    storageWarning,
    toasts,
    dismissToast,
    pushToast,
    addRoommate,
    renameRoommate,
    removeRoommate,
    addExpense,
    updateExpense,
    deleteExpense,
    recordSettlement,
    deleteSettlement,
    updateSettings,
    importStateJson,
    loadSampleData,
    clearAllData,
  } = useExpenseStore();

  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  const visibleExpenses = useMemo(() => {
    if (selectedMonth === 'all') return state.expenses;
    return state.expenses.filter((e) => getMonthKey(e.date) === selectedMonth);
  }, [state.expenses, selectedMonth]);

  const visibleSettlements = useMemo(() => {
    if (selectedMonth === 'all') return state.settlements;
    return state.settlements.filter((s) => s.month === selectedMonth);
  }, [state.settlements, selectedMonth]);

  const balances = useMemo(
    () => calculateRoommateBalances(state.roommates, visibleExpenses, visibleSettlements),
    [state.roommates, visibleExpenses, visibleSettlements]
  );

  const transfers = useMemo(() => simplifyDebts(balances), [balances]);

  const categoryTotals = useMemo(
    () => calculateCategoryTotals(visibleExpenses),
    [visibleExpenses]
  );

  const totalSpendCents = useMemo(
    () => visibleExpenses.reduce((sum, e) => sum + e.amountCents, 0),
    [visibleExpenses]
  );

  const handleOpenAddExpense = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = (
    data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => {
    if (editingId) {
      updateExpense(editingId, data);
    } else {
      addExpense(data);
    }
    const expMonth = getMonthKey(data.date);
    if (selectedMonth !== 'all' && expMonth !== selectedMonth) {
      setSelectedMonth(expMonth);
    }
  };

  const handleMarkSettled = (transfer: TransferSuggestion) => {
    recordSettlement({
      fromId: transfer.fromId,
      toId: transfer.toId,
      amountCents: transfer.amountCents,
      month: selectedMonth,
    });
  };

  const handleCopySummary = async () => {
    const text = buildSettlementSummaryText(
      state.settings.householdName,
      selectedMonth,
      totalSpendCents,
      state.roommates,
      balances,
      transfers,
      state.settings.currency
    );

    try {
      await navigator.clipboard.writeText(text);
      pushToast('Copied month-end summary to clipboard!');
    } catch {
      pushToast('Clipboard unavailable — use Export CSV or Print instead.', 'error');
    }
  };

  const handleExportCsv = () => {
    exportExpensesToCsv(
      visibleExpenses,
      state.roommates,
      balances,
      transfers,
      state.settings.currency,
      selectedMonth
    );
    pushToast('Exported CSV spreadsheet.');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        householdName={state.settings.householdName}
        onAddExpense={handleOpenAddExpense}
        onOpenSettings={() => setSettingsOpen(true)}
        onExportCsv={handleExportCsv}
        onPrint={() => window.print()}
        hasRoommates={state.roommates.length > 0}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {storageWarning && (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{storageWarning}</span>
          </div>
        )}

        <MonthSelector selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />

        <SummaryCards
          expenses={visibleExpenses}
          roommateCount={state.roommates.length}
          transfers={transfers}
          currency={state.settings.currency}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left column: Expenses & Category Breakdown */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            <CategoryBreakdown totals={categoryTotals} currency={state.settings.currency} />
            <ExpenseList
              expenses={visibleExpenses}
              roommates={state.roommates}
              currency={state.settings.currency}
              onEdit={handleOpenEditExpense}
              onDelete={(exp) => setExpenseToDelete(exp)}
              onAddNew={handleOpenAddExpense}
            />
          </div>

          {/* Right column: Who Owes Whom & Roommates */}
          <div className="space-y-6 lg:col-span-5 xl:col-span-4">
            <SettlementPanel
              householdName={state.settings.householdName}
              selectedMonth={selectedMonth}
              roommates={state.roommates}
              balances={balances}
              transfers={transfers}
              settlements={visibleSettlements}
              currency={state.settings.currency}
              onMarkSettled={handleMarkSettled}
              onDeleteSettlement={deleteSettlement}
              onCopySummary={handleCopySummary}
            />

            <RoommatePanel
              roommates={state.roommates}
              balances={balances}
              currency={state.settings.currency}
              onAdd={addRoommate}
              onRename={renameRoommate}
              onRemove={removeRoommate}
            />
          </div>
        </div>
      </main>

      <footer className="no-print border-t border-slate-200/70 bg-white/60 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>FairSplit — Shared roommate expense tracker. Data stays privately in your browser.</span>
          <span>Exact cent arithmetic · Minimum-transfer settlement engine</span>
        </div>
      </footer>

      <ExpenseFormModal
        open={expenseModalOpen}
        editingExpense={editingExpense}
        defaultMonth={selectedMonth}
        roommates={state.roommates}
        currency={state.settings.currency}
        onClose={() => setExpenseModalOpen(false)}
        onSave={handleSaveExpense}
      />

      <SettingsModal
        open={settingsOpen}
        settings={state.settings}
        onClose={() => setSettingsOpen(false)}
        onSave={updateSettings}
        onExportJson={() => {
          exportStateToJson(state);
          pushToast('Exported JSON backup file.');
        }}
        onImportJson={importStateJson}
        onLoadSampleData={loadSampleData}
        onClearAll={clearAllData}
      />

      <ConfirmModal
        open={expenseToDelete !== null}
        title="Delete expense?"
        description={
          expenseToDelete
            ? `Remove "${expenseToDelete.title}"? Month-end balances will recalculate immediately.`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setExpenseToDelete(null)}
        onConfirm={() => {
          if (expenseToDelete) {
            deleteExpense(expenseToDelete.id);
          }
          setExpenseToDelete(null);
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
