import type { CurrencyCode } from '../config/env';
import {
  CATEGORY_MAP,
  type AppState,
  type Expense,
  type Roommate,
  type RoommateBalance,
  type TransferSuggestion,
} from '../types/expense';
import { formatCurrency, formatMonthLabel } from './format';

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportExpensesToCsv(
  expenses: Expense[],
  roommates: Roommate[],
  balances: RoommateBalance[],
  transfers: TransferSuggestion[],
  currency: CurrencyCode,
  monthKey: string
): void {
  const nameById = new Map(roommates.map((r) => [r.id, r.name]));

  const lines: string[] = [];
  lines.push(`# FairSplit Export - ${formatMonthLabel(monthKey)}`);
  lines.push(
    ['Date', 'Title', 'Category', 'Paid By', 'Amount', 'Split Type', 'Split Details', 'Notes']
      .map(escapeCsvCell)
      .join(',')
  );

  for (const exp of expenses) {
    const shareDetails = exp.shares
      .map((s) => `${nameById.get(s.roommateId) ?? 'Unknown'}: ${(s.amountCents / 100).toFixed(2)}`)
      .join(' | ');

    lines.push(
      [
        exp.date,
        exp.title,
        CATEGORY_MAP[exp.category]?.label ?? exp.category,
        nameById.get(exp.paidById) ?? 'Unknown',
        (exp.amountCents / 100).toFixed(2),
        exp.splitType,
        shareDetails,
        exp.notes ?? '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  lines.push('');
  lines.push(['Roommate', 'Total Paid', 'Fair Share', 'Settlements Paid', 'Settlements Received', 'Net Balance'].map(escapeCsvCell).join(','));
  for (const b of balances) {
    lines.push(
      [
        b.roommate.name,
        (b.paidCents / 100).toFixed(2),
        (b.owedCents / 100).toFixed(2),
        (b.settlementsPaidCents / 100).toFixed(2),
        (b.settlementsReceivedCents / 100).toFixed(2),
        (b.netCents / 100).toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  lines.push('');
  lines.push(['Suggested Settlement', 'Amount'].map(escapeCsvCell).join(','));
  if (transfers.length === 0) {
    lines.push([escapeCsvCell('All settled up'), escapeCsvCell('0.00')].join(','));
  } else {
    for (const t of transfers) {
      lines.push(
        [
          `${nameById.get(t.fromId) ?? 'Unknown'} pays ${nameById.get(t.toId) ?? 'Unknown'}`,
          formatCurrency(t.amountCents, currency),
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }
  }

  downloadBlob(lines.join('\r\n'), `fairsplit-${monthKey}.csv`, 'text/csv;charset=utf-8;');
}

export function exportStateToJson(state: AppState): void {
  const filename = `fairsplit-backup-${new Date().toISOString().slice(0, 10)}.json`;
  downloadBlob(JSON.stringify(state, null, 2), filename, 'application/json');
}

export function buildSettlementSummaryText(
  householdName: string,
  monthKey: string,
  totalCents: number,
  roommates: Roommate[],
  balances: RoommateBalance[],
  transfers: TransferSuggestion[],
  currency: CurrencyCode
): string {
  const nameById = new Map(roommates.map((r) => [r.id, r.name]));
  const lines: string[] = [
    `${householdName} — ${formatMonthLabel(monthKey)} Expense Summary`,
    `Total Shared Expenses: ${formatCurrency(totalCents, currency)}`,
    '',
    'Balances:',
    ...balances.map((b) => {
      const status =
        b.netCents > 0
          ? `gets back ${formatCurrency(b.netCents, currency)}`
          : b.netCents < 0
            ? `owes ${formatCurrency(Math.abs(b.netCents), currency)}`
            : 'settled up';
      return `- ${b.roommate.name}: paid ${formatCurrency(b.paidCents, currency)}, share ${formatCurrency(b.owedCents, currency)} (${status})`;
    }),
    '',
    'Who Owes Whom:',
  ];

  if (transfers.length === 0) {
    lines.push('- Everyone is all settled up!');
  } else {
    for (const t of transfers) {
      lines.push(
        `- ${nameById.get(t.fromId) ?? 'Unknown'} -> ${nameById.get(t.toId) ?? 'Unknown'}: ${formatCurrency(t.amountCents, currency)}`
      );
    }
  }

  return lines.join('\n');
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
