export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

export const SUPPORTED_CURRENCIES: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; label: string; locale: string }
> = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)', locale: 'en-US' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)', locale: 'en-IN' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€)', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)', locale: 'en-GB' },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'Canadian Dollar (CA$)', locale: 'en-CA' },
  AUD: { code: 'AUD', symbol: 'A$', label: 'Australian Dollar (A$)', locale: 'en-AU' },
};

function parseCurrency(raw?: string): CurrencyCode {
  const upper = raw?.trim().toUpperCase();
  if (upper && upper in SUPPORTED_CURRENCIES) {
    return upper as CurrencyCode;
  }
  return 'USD';
}

export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'FairSplit',
  defaultCurrency: parseCurrency(import.meta.env.VITE_DEFAULT_CURRENCY),
  defaultLocale: import.meta.env.VITE_LOCALE?.trim() || 'en-US',
  storageKey: import.meta.env.VITE_STORAGE_KEY?.trim() || 'fairsplit_data_v1',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || '',
};
