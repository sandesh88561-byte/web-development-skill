import { APP_CONFIG } from '../config/env';
import type { AppState } from '../types/expense';
import { calculateEqualShares } from './calculations';
import { getCurrentMonthKey, shiftMonth } from './format';

export const STATE_VERSION = 1;

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyState(): AppState {
  return {
    version: STATE_VERSION,
    settings: {
      householdName: 'Apartment 4B',
      currency: APP_CONFIG.defaultCurrency,
    },
    roommates: [],
    expenses: [],
    settlements: [],
  };
}

export function createSampleState(): AppState {
  const currentMonth = getCurrentMonthKey();
  const prevMonth = shiftMonth(currentMonth, -1);
  const now = new Date().toISOString();

  const alex = { id: 'rm_alex', name: 'Alex', color: '#0f766e', createdAt: now };
  const maya = { id: 'rm_maya', name: 'Maya', color: '#4f46e5', createdAt: now };
  const jordan = { id: 'rm_jordan', name: 'Jordan', color: '#b45309', createdAt: now };
  const allIds = [alex.id, maya.id, jordan.id];

  return {
    version: STATE_VERSION,
    settings: {
      householdName: 'Apartment 4B',
      currency: APP_CONFIG.defaultCurrency,
    },
    roommates: [alex, maya, jordan],
    expenses: [
      {
        id: 'exp_1',
        title: 'Monthly Fiber Wi-Fi (1 Gbps)',
        amountCents: 7500,
        category: 'wifi',
        paidById: maya.id,
        date: `${currentMonth}-02`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(7500, allIds),
        notes: 'Auto-paid on the 2nd of each month',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_2',
        title: 'Costco Groceries & Pantry Restock',
        amountCents: 16480,
        category: 'groceries',
        paidById: alex.id,
        date: `${currentMonth}-05`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(16480, allIds),
        notes: 'Rice, eggs, milk, olive oil, veggies',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_3',
        title: 'Electricity Bill',
        amountCents: 11850,
        category: 'electricity',
        paidById: jordan.id,
        date: `${currentMonth}-09`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(11850, allIds),
        notes: 'Monthly power & AC usage',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_4',
        title: 'Water & Trash Utility',
        amountCents: 4620,
        category: 'water',
        paidById: alex.id,
        date: `${currentMonth}-11`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(4620, allIds),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_5',
        title: 'Mid-Month Fresh Produce & Milk',
        amountCents: 5840,
        category: 'groceries',
        paidById: maya.id,
        date: `${currentMonth}-14`,
        splitType: 'equal',
        participantIds: [alex.id, maya.id],
        shares: calculateEqualShares(5840, [alex.id, maya.id]),
        notes: 'Jordan was traveling this week',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_6',
        title: 'Dish Soap, Paper Towels & Filters',
        amountCents: 3210,
        category: 'household',
        paidById: alex.id,
        date: `${currentMonth}-16`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(3210, allIds),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_prev_1',
        title: 'Monthly Fiber Wi-Fi',
        amountCents: 7500,
        category: 'wifi',
        paidById: maya.id,
        date: `${prevMonth}-02`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(7500, allIds),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'exp_prev_2',
        title: 'Shared Groceries & Cleaning',
        amountCents: 13500,
        category: 'groceries',
        paidById: alex.id,
        date: `${prevMonth}-12`,
        splitType: 'equal',
        participantIds: allIds,
        shares: calculateEqualShares(13500, allIds),
        createdAt: now,
        updatedAt: now,
      },
    ],
    settlements: [
      {
        id: 'set_prev_1',
        fromId: jordan.id,
        toId: alex.id,
        amountCents: 6500,
        month: prevMonth,
        date: `${prevMonth}-28`,
        notes: 'Bank transfer — last month settled',
        createdAt: now,
      },
      {
        id: 'set_prev_2',
        fromId: jordan.id,
        toId: maya.id,
        amountCents: 500,
        month: prevMonth,
        date: `${prevMonth}-28`,
        notes: 'UPI / Venmo remainder',
        createdAt: now,
      },
    ],
  };
}
