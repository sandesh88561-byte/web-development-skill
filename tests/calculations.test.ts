import assert from 'node:assert/strict';
import {
  calculateCategoryTotals,
  calculateEqualShares,
  calculatePercentageShares,
  calculateRoommateBalances,
  parseAmountToCents,
  simplifyDebts,
} from '../src/utils/calculations.ts';
import type { Expense, Roommate, SettlementRecord } from '../src/types/expense.ts';

const roommates: Roommate[] = [
  { id: 'alice', name: 'Alice', color: '#0f766e', createdAt: '2026-12-01T00:00:00Z' },
  { id: 'bob', name: 'Bob', color: '#4f46e5', createdAt: '2026-12-01T00:00:00Z' },
  { id: 'carol', name: 'Carol', color: '#b45309', createdAt: '2026-12-01T00:00:00Z' },
];

// 1. Equal split remainder handling ($100 / 3)
const equalShares = calculateEqualShares(10000, ['alice', 'bob', 'carol']);
assert.deepEqual(
  equalShares.map((s) => s.amountCents),
  [3334, 3333, 3333],
  'Equal split of $100 across 3 should sum exactly to 10000 cents'
);
assert.equal(
  equalShares.reduce((sum, s) => sum + s.amountCents, 0),
  10000
);

// 2. Percentage split largest-remainder handling
const pctShares = calculatePercentageShares(10001, [
  { roommateId: 'alice', percentage: 50 },
  { roommateId: 'bob', percentage: 25 },
  { roommateId: 'carol', percentage: 25 },
]);
assert.equal(
  pctShares.reduce((sum, s) => sum + s.amountCents, 0),
  10001,
  'Percentage split must always sum to exact total cents'
);

// 3. Parse money strings strictly
assert.equal(parseAmountToCents('45.50'), 4550);
assert.equal(parseAmountToCents('1,234.5'), 123450);
assert.equal(parseAmountToCents('0'), null);
assert.equal(parseAmountToCents('-10.00'), null);
assert.equal(parseAmountToCents('12.345'), null);
assert.equal(parseAmountToCents('abc'), null);

// 4. Balances and minimum-transfer simplification
const expenses: Expense[] = [
  {
    id: 'e1',
    title: 'Groceries',
    amountCents: 9000,
    category: 'groceries',
    paidById: 'alice',
    date: '2026-12-05',
    splitType: 'equal',
    participantIds: ['alice', 'bob', 'carol'],
    shares: calculateEqualShares(9000, ['alice', 'bob', 'carol']),
    createdAt: '2026-12-05T00:00:00Z',
    updatedAt: '2026-12-05T00:00:00Z',
  },
  {
    id: 'e2',
    title: 'Wi-Fi',
    amountCents: 6000,
    category: 'wifi',
    paidById: 'bob',
    date: '2026-12-06',
    splitType: 'equal',
    participantIds: ['alice', 'bob', 'carol'],
    shares: calculateEqualShares(6000, ['alice', 'bob', 'carol']),
    createdAt: '2026-12-06T00:00:00Z',
    updatedAt: '2026-12-06T00:00:00Z',
  },
];

// Totals: 15000 => 5000 each
// Alice paid 9000 -> +4000
// Bob paid 6000 -> +1000
// Carol paid 0 -> -5000
const balances = calculateRoommateBalances(roommates, expenses, []);
assert.equal(balances.find((b) => b.roommate.id === 'alice')?.netCents, 4000);
assert.equal(balances.find((b) => b.roommate.id === 'bob')?.netCents, 1000);
assert.equal(balances.find((b) => b.roommate.id === 'carol')?.netCents, -5000);

const transfers = simplifyDebts(balances);
assert.equal(transfers.length, 2);
assert.deepEqual(
  transfers.map((t) => ({ from: t.fromId, to: t.toId, amount: t.amountCents })),
  [
    { from: 'carol', to: 'alice', amount: 4000 },
    { from: 'carol', to: 'bob', amount: 1000 },
  ]
);

// 5. Settlement records zero out net balances
const settlements: SettlementRecord[] = [
  {
    id: 's1',
    fromId: 'carol',
    toId: 'alice',
    amountCents: 4000,
    month: '2026-12',
    date: '2026-12-20',
    createdAt: '2026-12-20T00:00:00Z',
  },
  {
    id: 's2',
    fromId: 'carol',
    toId: 'bob',
    amountCents: 1000,
    month: '2026-12',
    date: '2026-12-20',
    createdAt: '2026-12-20T00:00:00Z',
  },
];
const settledBalances = calculateRoommateBalances(roommates, expenses, settlements);
assert.equal(simplifyDebts(settledBalances).length, 0);
assert.ok(settledBalances.every((b) => b.netCents === 0));

// 6. Category totals
const catTotals = calculateCategoryTotals(expenses);
assert.equal(catTotals[0].category, 'groceries');
assert.equal(catTotals[0].amountCents, 9000);
assert.equal(catTotals[0].percentage, 60);
assert.equal(catTotals[1].category, 'wifi');
assert.equal(catTotals[1].amountCents, 6000);
assert.equal(catTotals[1].percentage, 40);

console.log('All calculation tests passed!');
