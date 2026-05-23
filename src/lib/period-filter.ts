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

function getJakartaDateParts(date = new Date()): { year: number; month: number; day: number; weekday: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === 'year')?.value ?? '1970'),
    month: Number(parts.find((p) => p.type === 'month')?.value ?? '01'),
    day: Number(parts.find((p) => p.type === 'day')?.value ?? '01'),
    weekday: parts.find((p) => p.type === 'weekday')?.value ?? 'Sun',
  };
}

function jakartaStartIso(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month - 1, day, -7, 0, 0, 0)).toISOString();
}

export function isDateRangeKey(value: PeriodKey): value is DateRangeKey {
  return value === 'today' || value === 'week' || value === 'month' || value === 'all';
}

export function resolvePeriodBounds(period: PeriodKey): PeriodBounds {
  const now = new Date();
  const jakartaNow = getJakartaDateParts(now);

  if (period === 'today') return getJakartaDayBounds();
  if (period === 'all') return {};

  if (period === 'week') {
    const weekdayIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(jakartaNow.weekday);
    const offset = weekdayIndex >= 0 ? weekdayIndex : 0;
    const start = new Date(Date.UTC(jakartaNow.year, jakartaNow.month - 1, jakartaNow.day - offset, -7, 0, 0, 0));
    const end = new Date(Date.UTC(jakartaNow.year, jakartaNow.month - 1, jakartaNow.day - offset + 7, -7, 0, 0, 0));
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }

  if (period === 'month') {
    return {
      dateFrom: jakartaStartIso(jakartaNow.year, jakartaNow.month, 1),
      dateTo: jakartaStartIso(jakartaNow.year, jakartaNow.month + 1, 1),
    };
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
