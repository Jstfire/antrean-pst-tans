import { getJakartaDayBounds } from './jakarta-date';

export type DateRangeKey = 'today' | 'week' | 'month' | 'all';
export type PeriodKey = DateRangeKey | `year-${number}`;

export interface SelectOption {
  value: string;
  label: string;
}

export interface PeriodBounds {
  dateFrom?: string;
  dateTo?: string;
}

export function yearOptionsFromYears(years: number[]): SelectOption[] {
  return Array.from(new Set(years))
    .filter((year) => Number.isInteger(year) && year > 1900)
    .sort((a, b) => b - a)
    .map((year) => ({ value: `year-${year}`, label: `Tahun ${year}` }));
}

function getYearOptions(): SelectOption[] {
  const now = new Date();
  const years: SelectOption[] = [];

  for (let offset = 5; offset >= 0; offset--) {
    const year = now.getFullYear() - offset;
    years.push({ value: `year-${year}`, label: `Tahun ${year}` });
  }

  return yearOptionsFromYears(years.map((option) => Number(option.value.slice(5))));
}

export const DATE_RANGE_OPTIONS: SelectOption[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'week', label: 'Minggu Ini' },
  { value: 'month', label: 'Bulan Ini' },
  { value: 'all', label: 'Semua Waktu' },
];

export const YEAR_OPTIONS: SelectOption[] = getYearOptions();

export const PERIOD_OPTIONS: SelectOption[] = [
  ...DATE_RANGE_OPTIONS,
  ...YEAR_OPTIONS,
];

export function isDateRangeKey(value: PeriodKey): value is DateRangeKey {
  return value === 'today' || value === 'week' || value === 'month' || value === 'all';
}

export function resolvePeriodBounds(period: PeriodKey): PeriodBounds {
  const now = new Date();

  if (period === 'today') return getJakartaDayBounds();
  if (period === 'all') return {};

  if (period === 'week') {
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }

  if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }

  if (period.startsWith('year-')) {
    const year = Number(period.slice(5));
    const start = new Date(year, 0, 1, 0, 0, 0, 0);
    const end = new Date(year + 1, 0, 1, 0, 0, 0, 0);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }

  const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
  return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
}

export function periodLabel(period: PeriodKey): string {
  return PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? 'Periode';
}
