import { getJakartaDayBounds } from './jakarta-date';

export type PeriodKey = 'today' | 'month' | 'year' | 'last-year' | 'all';

export interface PeriodOption {
  value: PeriodKey;
  label: string;
}

export interface PeriodBounds {
  dateFrom?: string;
  dateTo?: string;
}

export const PERIOD_OPTIONS: PeriodOption[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'month', label: 'Bulan Ini' },
  { value: 'year', label: 'Tahun Ini' },
  { value: 'last-year', label: 'Tahun Sebelumnya' },
  { value: 'all', label: 'Semua Tahun' },
];

export function resolvePeriodBounds(period: PeriodKey): PeriodBounds {
  const now = new Date();
  if (period === 'today') return getJakartaDayBounds();
  if (period === 'all') return {};

  const year = period === 'last-year' ? now.getFullYear() - 1 : now.getFullYear();
  const month = now.getMonth();

  if (period === 'month') {
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 1, 0, 0, 0, 0);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }

  const start = new Date(year, 0, 1, 0, 0, 0, 0);
  const end = new Date(year + 1, 0, 1, 0, 0, 0, 0);
  return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
}

export function periodLabel(period: PeriodKey): string {
  return PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? 'Periode';
}
