import { APP_CONFIG, SUPPORTED_CURRENCIES, type CurrencyCode } from '../config/env';
import type { AppState } from '../types/expense';
import { createSampleState, STATE_VERSION } from './sampleData';

export function isValidAppState(candidate: unknown): candidate is AppState {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;

  if (!Array.isArray(obj.roommates) || !Array.isArray(obj.expenses) || !Array.isArray(obj.settlements)) {
    return false;
  }

  const settings = obj.settings as Record<string, unknown> | undefined;
  if (!settings || typeof settings.householdName !== 'string') {
    return false;
  }

  for (const r of obj.roommates) {
    if (
      !r ||
      typeof r !== 'object' ||
      typeof (r as Record<string, unknown>).id !== 'string' ||
      typeof (r as Record<string, unknown>).name !== 'string'
    ) {
      return false;
    }
  }

  for (const e of obj.expenses) {
    if (
      !e ||
      typeof e !== 'object' ||
      typeof (e as Record<string, unknown>).id !== 'string' ||
      typeof (e as Record<string, unknown>).title !== 'string' ||
      typeof (e as Record<string, unknown>).amountCents !== 'number' ||
      !Array.isArray((e as Record<string, unknown>).shares)
    ) {
      return false;
    }
  }

  return true;
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(APP_CONFIG.storageKey);
    if (!raw) {
      return createSampleState();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAppState(parsed)) {
      return createSampleState();
    }
    const currency: CurrencyCode =
      parsed.settings.currency in SUPPORTED_CURRENCIES
        ? parsed.settings.currency
        : APP_CONFIG.defaultCurrency;

    return {
      ...parsed,
      version: STATE_VERSION,
      settings: {
        ...parsed.settings,
        currency,
      },
    };
  } catch {
    return createSampleState();
  }
}

export function saveState(state: AppState): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not save to browser storage. Storage may be full or restricted.',
    };
  }
}
