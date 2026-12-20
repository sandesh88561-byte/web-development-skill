import type { ExpenseCategory, Roommate, SplitType } from '../types/expense';
import {
  calculateEqualShares,
  calculatePercentageShares,
  parseAmountToCents,
} from './calculations';

export interface ExpenseFormValues {
  title: string;
  amount: string;
  category: ExpenseCategory;
  paidById: string;
  date: string;
  splitType: SplitType;
  participantIds: string[];
  exactAmounts: Record<string, string>;
  percentages: Record<string, string>;
  notes: string;
}

export interface ValidationErrors {
  title?: string;
  amount?: string;
  paidById?: string;
  date?: string;
  participants?: string;
  split?: string;
}

export function validateRoommateName(
  rawName: string,
  existing: Roommate[],
  ignoreId?: string
): string | null {
  const name = rawName.trim();
  if (!name) return 'Please enter a roommate name.';
  if (name.length < 2) return 'Name must be at least 2 characters.';
  if (name.length > 32) return 'Name must be 32 characters or fewer.';

  const duplicate = existing.some(
    (r) => r.id !== ignoreId && r.name.trim().toLowerCase() === name.toLowerCase()
  );
  if (duplicate) return `"${name}" is already in the household.`;
  return null;
}

export function validateExpenseForm(values: ExpenseFormValues, roommates: Roommate[]) {
  const errors: ValidationErrors = {};

  const title = values.title.trim();
  if (!title) {
    errors.title = 'Enter a short description (e.g., Weekly groceries).';
  } else if (title.length > 80) {
    errors.title = 'Description must be 80 characters or fewer.';
  }

  const amountCents = parseAmountToCents(values.amount);
  if (amountCents === null) {
    errors.amount = 'Enter a valid amount greater than 0 (max 2 decimals).';
  } else if (amountCents > 100_000_000) {
    errors.amount = 'Amount seems unusually high (max 1,000,000.00).';
  }

  if (!values.paidById || !roommates.some((r) => r.id === values.paidById)) {
    errors.paidById = 'Select who paid this bill.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    errors.date = 'Choose a valid date.';
  }

  if (values.participantIds.length === 0) {
    errors.participants = 'Select at least one roommate to split with.';
  }

  let shares = [] as ReturnType<typeof calculateEqualShares>;

  if (amountCents !== null && values.participantIds.length > 0) {
    if (values.splitType === 'equal') {
      shares = calculateEqualShares(amountCents, values.participantIds);
    } else if (values.splitType === 'exact') {
      let sum = 0;
      let hasInvalid = false;
      const parsed: Array<{ roommateId: string; amountCents: number }> = [];

      for (const id of values.participantIds) {
        const raw = (values.exactAmounts[id] ?? '').trim();
        if (raw === '' || raw === '0' || raw === '0.00') {
          parsed.push({ roommateId: id, amountCents: 0 });
          continue;
        }
        const cents = parseAmountToCents(raw);
        if (cents === null) {
          hasInvalid = true;
          break;
        }
        sum += cents;
        parsed.push({ roommateId: id, amountCents: cents });
      }

      if (hasInvalid) {
        errors.split = 'Every exact share must be a valid non-negative amount (max 2 decimals).';
      } else if (sum !== amountCents) {
        const diff = (amountCents - sum) / 100;
        const label = diff > 0 ? `${diff.toFixed(2)} remaining` : `${Math.abs(diff).toFixed(2)} over`;
        errors.split = `Exact shares must equal the total amount (${label}).`;
      } else {
        shares = parsed;
      }
    } else if (values.splitType === 'percentage') {
      let pctSum = 0;
      let hasInvalid = false;
      const entries: Array<{ roommateId: string; percentage: number }> = [];

      for (const id of values.participantIds) {
        const raw = (values.percentages[id] ?? '').trim();
        const num = Number(raw);
        if (raw === '' || Number.isNaN(num) || num < 0 || num > 100) {
          hasInvalid = true;
          break;
        }
        pctSum += num;
        entries.push({ roommateId: id, percentage: num });
      }

      if (hasInvalid) {
        errors.split = 'Each percentage must be a number between 0 and 100.';
      } else if (Math.abs(pctSum - 100) > 0.01) {
        const diff = 100 - pctSum;
        const label = diff > 0 ? `${diff.toFixed(2)}% remaining` : `${Math.abs(diff).toFixed(2)}% over`;
        errors.split = `Percentages must add up to 100% (${label}).`;
      } else {
        shares = calculatePercentageShares(amountCents, entries);
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    amountCents: amountCents ?? 0,
    shares,
  };
}
