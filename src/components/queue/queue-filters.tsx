import { type Component, createSignal, onMount } from 'solid-js';
import { Select, type SelectOption } from '~/components/ui/select';
import { getServiceOptions } from '~/server/api/queue';
import type { QueueStatus, QueueFilters } from '~/server/api/queue';

interface QueueFiltersProps {
  filters: QueueFilters;
  onFiltersChange: (filters: QueueFilters) => void;
}

const statusOptions: SelectOption[] = [
  { value: '', label: 'Semua Status' },
  { value: 'WAITING', label: 'Menunggu' },
  { value: 'SERVING', label: 'Dilayani' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'CANCELED', label: 'Dibatalkan' },
];

const dateOptions: SelectOption[] = [
  { value: '', label: 'Semua Waktu' },
  { value: 'today', label: 'Hari Ini' },
  { value: 'week', label: 'Minggu Ini' },
  { value: 'month', label: 'Bulan Ini' },
  { value: 'custom', label: 'Kustom' },
];

function getDateRange(period: string): { dateFrom?: string; dateTo?: string } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (period) {
    case 'today':
      return {
        dateFrom: today.toISOString(),
        dateTo: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString(),
      };
    case 'week': {
      const dayOfWeek = today.getDay();
      const monday = new Date(today.getTime() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) * 24 * 60 * 60 * 1000);
      return {
        dateFrom: monday.toISOString(),
        dateTo: new Date(monday.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
    }
    case 'month': {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      return {
        dateFrom: firstDay.toISOString(),
        dateTo: lastDay.toISOString(),
      };
    }
    default:
      return {};
  }
}

export const QueueFiltersBar: Component<QueueFiltersProps> = (props) => {
  const [datePeriod, setDatePeriod] = createSignal('');
  const [serviceOptions, setServiceOptions] = createSignal<SelectOption[]>([
    { value: '', label: 'Semua Layanan' },
  ]);

  onMount(async () => {
    try {
      const options = await getServiceOptions();
      setServiceOptions([
        { value: '', label: 'Semua Layanan' },
        ...options.map((s) => ({ value: s.id, label: s.name })),
      ]);
    } catch {
      setServiceOptions([{ value: '', label: 'Semua Layanan' }]);
    }
  });

  const handleStatusChange = (value: string) => {
    props.onFiltersChange({
      ...props.filters,
      status: (value || undefined) as QueueStatus | undefined,
    });
  };

  const handleDateChange = (value: string) => {
    setDatePeriod(value);
    if (value === 'custom') {
      return;
    }
    const range = getDateRange(value);
    props.onFiltersChange({
      ...props.filters,
      dateFrom: range.dateFrom,
      dateTo: range.dateTo,
    });
  };

  const handleServiceChange = (value: string) => {
    props.onFiltersChange({
      ...props.filters,
      serviceId: value || undefined,
    });
  };

  const handleCustomDateFrom = (e: Event) => {
    const target = e.currentTarget as HTMLInputElement;
    props.onFiltersChange({
      ...props.filters,
      dateFrom: target.value ? new Date(target.value).toISOString() : undefined,
    });
  };

  const handleCustomDateTo = (e: Event) => {
    const target = e.currentTarget as HTMLInputElement;
    props.onFiltersChange({
      ...props.filters,
      dateTo: target.value ? new Date(target.value + 'T23:59:59').toISOString() : undefined,
    });
  };

  return (
    <div class="grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end">
      <div class="min-w-0 lg:min-w-[160px]">
        <Select
          label="Status"
          options={statusOptions}
          value={props.filters.status ?? ''}
          onChange={handleStatusChange}
          placeholder="Semua Status"
        />
      </div>
      <div class="min-w-0 lg:min-w-[160px]">
        <Select
          label="Periode"
          options={dateOptions}
          value={datePeriod()}
          onChange={handleDateChange}
          placeholder="Semua Waktu"
        />
      </div>
      <div class="min-w-0 sm:col-span-2 lg:col-span-1 lg:min-w-[180px]">
        <Select
          label="Layanan"
          options={serviceOptions()}
          value={props.filters.serviceId ?? ''}
          onChange={handleServiceChange}
          placeholder="Semua Layanan"
        />
      </div>
      {datePeriod() === 'custom' && (
        <>
          <div class="flex min-w-0 flex-col gap-1.5">
            <label for="date-from" class="text-sm font-medium text-muted-foreground">Dari</label>
            <input
              id="date-from"
              type="date"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              onChange={handleCustomDateFrom}
            />
          </div>
          <div class="flex min-w-0 flex-col gap-1.5">
            <label for="date-to" class="text-sm font-medium text-muted-foreground">Sampai</label>
            <input
              id="date-to"
              type="date"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              onChange={handleCustomDateTo}
            />
          </div>
        </>
      )}
    </div>
  );
};
