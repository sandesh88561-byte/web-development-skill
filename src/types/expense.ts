import type { CurrencyCode } from '../config/env';

export type ExpenseCategory =
  | 'groceries'
  | 'wifi'
  | 'electricity'
  | 'water'
  | 'gas'
  | 'household'
  | 'other';

export type SplitType = 'equal' | 'exact' | 'percentage';

export interface CategoryMeta {
  id: ExpenseCategory;
  label: string;
  shortLabel: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'groceries',
    label: 'Groceries',
    shortLabel: 'Groceries',
    color: '#10b981',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
  },
  {
    id: 'wifi',
    label: 'Wi-Fi & Internet',
    shortLabel: 'Wi-Fi',
    color: '#6366f1',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-200',
  },
  {
    id: 'electricity',
    label: 'Electricity',
    shortLabel: 'Electric',
    color: '#f59e0b',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
  },
  {
    id: 'water',
    label: 'Water Utility',
    shortLabel: 'Water',
    color: '#0ea5e9',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-200',
  },
  {
    id: 'gas',
    label: 'Gas & Heating',
    shortLabel: 'Gas',
    color: '#f97316',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-200',
  },
  {
    id: 'household',
    label: 'Household Supplies',
    shortLabel: 'Household',
    color: '#8b5cf6',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
  },
  {
    id: 'other',
    label: 'Other Shared',
    shortLabel: 'Other',
    color: '#64748b',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-200',
  },
];

export const CATEGORY_MAP: Record<ExpenseCategory, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ExpenseCategory, CategoryMeta>
);

export const AVATAR_PALETTE = [
  '#0f766e',
  '#4f46e5',
  '#b45309',
  '#be123c',
  '#0369a1',
  '#6d28d9',
  '#15803d',
  '#c2410c',
];

export interface Roommate {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface ExpenseShare {
  roommateId: string;
  amountCents: number;
  percentage?: number;
}

export interface Expense {
  id: string;
  title: string;
  amountCents: number;
  category: ExpenseCategory;
  paidById: string;
  date: string; // YYYY-MM-DD
  splitType: SplitType;
  participantIds: string[];
  shares: ExpenseShare[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettlementRecord {
  id: string;
  fromId: string;
  toId: string;
  amountCents: number;
  month: string; // YYYY-MM
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface AppSettings {
  householdName: string;
  currency: CurrencyCode;
}

export interface AppState {
  version: number;
  settings: AppSettings;
  roommates: Roommate[];
  expenses: Expense[];
  settlements: SettlementRecord[];
}

export interface RoommateBalance {
  roommate: Roommate;
  paidCents: number;
  owedCents: number;
  settlementsPaidCents: number;
  settlementsReceivedCents: number;
  netCents: number; // positive => others owe this person, negative => owes others
}

export interface TransferSuggestion {
  id: string;
  fromId: string;
  toId: string;
  amountCents: number;
}

export interface CategoryTotal {
  category: ExpenseCategory;
  amountCents: number;
  count: number;
  percentage: number;
}
