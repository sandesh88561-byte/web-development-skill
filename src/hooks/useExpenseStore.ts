import { useCallback, useEffect, useState } from 'react';
import type { CurrencyCode } from '../config/env';
import {
  AVATAR_PALETTE,
  type AppState,
  type Expense,
  type Roommate,
  type SettlementRecord,
} from '../types/expense';
import { getCurrentMonthKey, getTodayISO } from '../utils/format';
import { createEmptyState, createId, createSampleState } from '../utils/sampleData';
import { isValidAppState, loadState, saveState } from '../utils/storage';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export function useExpenseStore() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const result = saveState(state);
    if (!result.ok && result.error) {
      setStorageWarning(result.error);
    } else if (storageWarning) {
      setStorageWarning(null);
    }
  }, [state, storageWarning]);

  const addRoommate = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      setState((prev) => {
        const usedColors = new Set(prev.roommates.map((r) => r.color));
        const nextColor =
          AVATAR_PALETTE.find((c) => !usedColors.has(c)) ??
          AVATAR_PALETTE[prev.roommates.length % AVATAR_PALETTE.length];
        const nextRoommate: Roommate = {
          id: createId('rm'),
          name: trimmed,
          color: nextColor,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          roommates: [...prev.roommates, nextRoommate],
        };
      });
      pushToast(`Added ${trimmed} to the household.`);
    },
    [pushToast]
  );

  const renameRoommate = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      setState((prev) => ({
        ...prev,
        roommates: prev.roommates.map((r) => (r.id === id ? { ...r, name: trimmed } : r)),
      }));
      pushToast(`Updated roommate name to ${trimmed}.`);
    },
    [pushToast]
  );

  const removeRoommate = useCallback(
    (id: string): { ok: boolean; reason?: string } => {
      const target = state.roommates.find((r) => r.id === id);
      if (!target) return { ok: false, reason: 'Roommate not found.' };

      const linkedExpenses = state.expenses.filter(
        (e) => e.paidById === id || e.shares.some((s) => s.roommateId === id)
      );
      if (linkedExpenses.length > 0) {
        return {
          ok: false,
          reason: `${target.name} is part of ${linkedExpenses.length} expense${
            linkedExpenses.length === 1 ? '' : 's'
          }. Remove or edit those expenses first so balances stay accurate.`,
        };
      }

      const linkedSettlements = state.settlements.filter(
        (s) => s.fromId === id || s.toId === id
      );
      if (linkedSettlements.length > 0) {
        return {
          ok: false,
          reason: `${target.name} appears in ${linkedSettlements.length} recorded settlement${
            linkedSettlements.length === 1 ? '' : 's'
          }. Delete those records first.`,
        };
      }

      setState((prev) => ({
        ...prev,
        roommates: prev.roommates.filter((r) => r.id !== id),
      }));
      pushToast(`Removed ${target.name}.`, 'info');
      return { ok: true };
    },
    [state.roommates, state.expenses, state.settlements, pushToast]
  );

  const addExpense = useCallback(
    (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const record: Expense = {
        ...expense,
        id: createId('exp'),
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        expenses: [record, ...prev.expenses],
      }));
      pushToast(`Logged "${expense.title}".`);
    },
    [pushToast]
  );

  const updateExpense = useCallback(
    (id: string, patch: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) =>
          e.id === id ? { ...e, ...patch, updatedAt: now } : e
        ),
      }));
      pushToast(`Updated "${patch.title}".`);
    },
    [pushToast]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      const target = state.expenses.find((e) => e.id === id);
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      if (target) {
        pushToast(`Deleted "${target.title}".`, 'info');
      }
    },
    [state.expenses, pushToast]
  );

  const recordSettlement = useCallback(
    (params: { fromId: string; toId: string; amountCents: number; month: string; notes?: string }) => {
      const effectiveMonth = params.month === 'all' ? getCurrentMonthKey() : params.month;
      const record: SettlementRecord = {
        id: createId('set'),
        fromId: params.fromId,
        toId: params.toId,
        amountCents: params.amountCents,
        month: effectiveMonth,
        date: getTodayISO(),
        notes: params.notes,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        settlements: [record, ...prev.settlements],
      }));
      pushToast('Marked payment as settled!');
    },
    [pushToast]
  );

  const deleteSettlement = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        settlements: prev.settlements.filter((s) => s.id !== id),
      }));
      pushToast('Removed settlement record.', 'info');
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (patch: { householdName?: string; currency?: CurrencyCode }) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
        },
      }));
      pushToast('Saved household settings.');
    },
    [pushToast]
  );

  const importStateJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(rawJson);
        if (!isValidAppState(parsed)) {
          return { ok: false, error: 'The selected file is not a valid FairSplit backup.' };
        }
        setState(parsed);
        pushToast('Backup imported successfully!');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not read JSON file. Please check the file contents.' };
      }
    },
    [pushToast]
  );

  const loadSampleData = useCallback(() => {
    setState(createSampleState());
    pushToast('Loaded sample groceries, Wi-Fi & utility bills.');
  }, [pushToast]);

  const clearAllData = useCallback(() => {
    setState(createEmptyState());
    pushToast('Cleared all data. Add roommates to start fresh!', 'info');
  }, [pushToast]);

  return {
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
  };
}
