import type {
  CategoryTotal,
  Expense,
  ExpenseCategory,
  ExpenseShare,
  Roommate,
  RoommateBalance,
  SettlementRecord,
  TransferSuggestion,
} from '../types/expense';

/**
 * Safely splits an integer cent total equally among participants.
 * Any remainder pennies are distributed one cent at a time to the first N participants
 * so that the sum of shares always equals totalCents exactly.
 */
export function calculateEqualShares(totalCents: number, participantIds: string[]): ExpenseShare[] {
  if (participantIds.length === 0 || totalCents <= 0) {
    return [];
  }
  const base = Math.floor(totalCents / participantIds.length);
  const remainder = totalCents - base * participantIds.length;

  return participantIds.map((roommateId, idx) => ({
    roommateId,
    amountCents: base + (idx < remainder ? 1 : 0),
  }));
}

/**
 * Safely splits an integer cent total according to percentage weights
 * using the largest-remainder method so shares always sum to totalCents.
 */
export function calculatePercentageShares(
  totalCents: number,
  entries: Array<{ roommateId: string; percentage: number }>
): ExpenseShare[] {
  if (entries.length === 0 || totalCents <= 0) {
    return [];
  }

  const raw = entries.map((entry, idx) => {
    const exact = (totalCents * entry.percentage) / 100;
    const floor = Math.floor(exact);
    return {
      idx,
      roommateId: entry.roommateId,
      percentage: entry.percentage,
      floor,
      frac: exact - floor,
    };
  });

  const floorSum = raw.reduce((sum, item) => sum + item.floor, 0);
  let remaining = totalCents - floorSum;

  const sortedByFrac = [...raw].sort((a, b) => b.frac - a.frac || a.idx - b.idx);
  const bonusIndices = new Set<number>();
  for (let i = 0; i < sortedByFrac.length && remaining > 0; i++) {
    bonusIndices.add(sortedByFrac[i].idx);
    remaining -= 1;
  }

  return raw.map((item) => ({
    roommateId: item.roommateId,
    amountCents: item.floor + (bonusIndices.has(item.idx) ? 1 : 0),
    percentage: item.percentage,
  }));
}

/**
 * Computes each roommate's paid total, fair share owed, settlements made/received,
 * and final net balance in integer cents.
 *
 * Sign convention:
 *   netCents > 0  => roommate is owed money (creditor)
 *   netCents < 0  => roommate owes money (debtor)
 */
export function calculateRoommateBalances(
  roommates: Roommate[],
  expenses: Expense[],
  settlements: SettlementRecord[]
): RoommateBalance[] {
  const paidMap = new Map<string, number>();
  const owedMap = new Map<string, number>();
  const sentMap = new Map<string, number>();
  const recvMap = new Map<string, number>();

  for (const r of roommates) {
    paidMap.set(r.id, 0);
    owedMap.set(r.id, 0);
    sentMap.set(r.id, 0);
    recvMap.set(r.id, 0);
  }

  for (const expense of expenses) {
    if (paidMap.has(expense.paidById)) {
      paidMap.set(expense.paidById, (paidMap.get(expense.paidById) ?? 0) + expense.amountCents);
    }

    for (const share of expense.shares) {
      if (owedMap.has(share.roommateId)) {
        owedMap.set(share.roommateId, (owedMap.get(share.roommateId) ?? 0) + share.amountCents);
      }
    }
  }

  for (const settlement of settlements) {
    if (sentMap.has(settlement.fromId)) {
      sentMap.set(
        settlement.fromId,
        (sentMap.get(settlement.fromId) ?? 0) + settlement.amountCents
      );
    }
    if (recvMap.has(settlement.toId)) {
      recvMap.set(
        settlement.toId,
        (recvMap.get(settlement.toId) ?? 0) + settlement.amountCents
      );
    }
  }

  return roommates.map((roommate) => {
    const paidCents = paidMap.get(roommate.id) ?? 0;
    const owedCents = owedMap.get(roommate.id) ?? 0;
    const settlementsPaidCents = sentMap.get(roommate.id) ?? 0;
    const settlementsReceivedCents = recvMap.get(roommate.id) ?? 0;
    const netCents = paidCents - owedCents + settlementsPaidCents - settlementsReceivedCents;

    return {
      roommate,
      paidCents,
      owedCents,
      settlementsPaidCents,
      settlementsReceivedCents,
      netCents,
    };
  });
}

/**
 * Greedy minimum-transfer debt simplification.
 * Repeatedly pairs the largest debtor with the largest creditor until all balances settle.
 */
export function simplifyDebts(balances: RoommateBalance[]): TransferSuggestion[] {
  const debtors = balances
    .filter((b) => b.netCents < 0)
    .map((b) => ({ id: b.roommate.id, amount: Math.abs(b.netCents) }))
    .sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id));

  const creditors = balances
    .filter((b) => b.netCents > 0)
    .map((b) => ({ id: b.roommate.id, amount: b.netCents }))
    .sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id));

  const transfers: TransferSuggestion[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    if (amount > 0) {
      transfers.push({
        id: `${debtor.id}->${creditor.id}:${amount}`,
        fromId: debtor.id,
        toId: creditor.id,
        amountCents: amount,
      });
    }

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount === 0) i += 1;
    if (creditor.amount === 0) j += 1;
  }

  return transfers;
}

/**
 * Computes total spent and percentage breakdown per expense category.
 */
export function calculateCategoryTotals(expenses: Expense[]): CategoryTotal[] {
  const totalCents = expenses.reduce((sum, e) => sum + e.amountCents, 0);
  const map = new Map<ExpenseCategory, { amountCents: number; count: number }>();

  for (const exp of expenses) {
    const prev = map.get(exp.category) ?? { amountCents: 0, count: 0 };
    map.set(exp.category, {
      amountCents: prev.amountCents + exp.amountCents,
      count: prev.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([category, data]) => ({
      category,
      amountCents: data.amountCents,
      count: data.count,
      percentage: totalCents > 0 ? (data.amountCents / totalCents) * 100 : 0,
    }))
    .sort((a, b) => b.amountCents - a.amountCents);
}

/**
 * Utility helpers for money conversion with exact integer-cent parsing.
 */
export function parseAmountToCents(input: string): number | null {
  const trimmed = input.trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const [whole, frac = ''] = trimmed.split('.');
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents <= 0) {
    return null;
  }
  return cents;
}

export function centsToInputString(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function getMonthKey(dateString: string): string {
  return dateString.slice(0, 7);
}
