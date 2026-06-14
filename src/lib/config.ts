export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_LOCALE = 'en-US';

export function formatCurrency(amount: number | string | null | undefined, currency = DEFAULT_CURRENCY) {
  const numericAmount = Number(amount || 0);
  try {
    return new Intl.NumberFormat(DEFAULT_LOCALE, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    return `$${numericAmount.toFixed(2)}`;
  }
}

export function dollarsToCents(amount: number) {
  return Math.round(Number(amount || 0) * 100);
}
