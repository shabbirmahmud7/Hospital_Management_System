// Nepali formatting: rupees with lakh grouping and Bikram Sambat (BS) dates.

import type { PaymentMethod } from '@/types';

export const CURRENCY = 'Rs.';

export const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'eSewa', 'Khalti', 'Fonepay', 'Card', 'Bank Transfer', 'Insurance'];

/** Rs. 1,25,000 for whole amounts, Rs. 25.50 otherwise. */
export function money(n: number): string {
  const v = Number(n) || 0;
  const whole = Number.isInteger(Math.round(v * 100) / 100);
  return `${CURRENCY} ${v.toLocaleString('en-IN', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

const BS_MONTHS = ['Baishakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];

// Days in each BS month, 2070–2090 BS (2013–2034 AD). 2070 Baishakh 1 = 2013-04-14.
const BS_MONTH_DAYS: Record<number, number[]> = {
  2070: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30], 2071: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2072: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30], 2073: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2074: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], 2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], 2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], 2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], 2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2082: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2083: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], 2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30],
  2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30],
  2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
};
const BS_EPOCH = Date.UTC(2013, 3, 14);

/** AD date ("2026-11-01" or a Date) to BS ("Kartik 16, 2083"). Empty string if it can't be read. */
export function bs(date: string | Date | null | undefined): string {
  if (!date) return '';
  const iso = typeof date === 'string' ? date : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return '';
  let days = Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - BS_EPOCH) / 86400000);
  if (days < 0) return '';
  for (let y = 2070; BS_MONTH_DAYS[y]; y++) {
    for (let mo = 0; mo < 12; mo++) {
      if (days < BS_MONTH_DAYS[y][mo]) return `${BS_MONTHS[mo]} ${days + 1}, ${y}`;
      days -= BS_MONTH_DAYS[y][mo];
    }
  }
  return '';
}
