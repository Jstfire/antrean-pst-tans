import { createSignal, Show, For, onCleanup, onMount, type Component } from 'solid-js';
import { Title as MetaTitle } from '@solidjs/meta';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Select } from '~/components/ui/select';
import { getAnalytics, exportData } from '~/server/api/analytics';
import { Chart, Title, Tooltip, Legend, Colors, Filler } from 'chart.js';
import { Bar, Pie, Line } from 'solid-chartjs';
import { BarChart3, PieChart, TrendingUp, Download, Users, Clock, CheckCircle, Timer } from 'lucide-solid';
import { format, startOfMonth, startOfToday, startOfWeek, subMonths } from 'date-fns';
import { APP_SHORT } from '~/lib/constants';

// Register Chart.js components
import {
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
} from 'chart.js';

Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Colors,
  Filler
);

interface ServiceDistribution {
  serviceId: string;
  serviceName: string;
  count: number;
}

interface QueueTypeDistribution {
  queueType: string;
  count: number;
}

interface DailyTrend {
  date: string;
  count: number;
}

interface AdminPerformance {
  adminId: string;
  adminName: string;
  served: number;
  avgServiceTimeMinutes: number | null;
}

interface AnalyticsResult {
  summary: {
    totalVisitors: number;
    completedServices: number;
    canceledServices: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
  };
  serviceDistribution: ServiceDistribution[];
  queueTypeDistribution: QueueTypeDistribution[];
  dailyTrends: DailyTrend[];
  adminPerformance: AdminPerformance[];
  dataLastUpdatedAt: string;
}

const TIME_RANGES = [
  { key: 'today', label: 'Hari Ini' },
  { key: 'week', label: 'Minggu Ini' },
  { key: 'month', label: 'Bulan Ini' },
  { key: '3months', label: '3 Bulan Terakhir' },
] as const;

type TimeRange = typeof TIME_RANGES[number]['key'];

function resolveStartDate(range: TimeRange): string {
  const now = new Date();
  const date = range === 'today'
    ? startOfToday()
    : range === 'week'
      ? startOfWeek(now, { weekStartsOn: 1 })
      : range === 'month'
        ? startOfMonth(now)
        : subMonths(now, 3);
  return format(date, 'yyyy-MM-dd');
}

const AnalyticsPage: Component = () => {
  const [timeRange, setTimeRange] = createSignal<TimeRange>('month');
  const [startDate, setStartDate] = createSignal(resolveStartDate('month'));
  const [lastUpdated, setLastUpdated] = createSignal<string | null>(null);
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [exporting, setExporting] = createSignal(false);

  const [analyticsData, setAnalyticsData] = createSignal<AnalyticsResult | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = createSignal(true);

  const loadAnalytics = async (date = startDate()) => {
    setAnalyticsLoading(true);
    const result = await getAnalytics(date);
    if (result.success) {
      setAnalyticsData(result.data);
      setLastUpdated(result.data.dataLastUpdatedAt);
    } else {
      setAnalyticsData(null);
      setLastUpdated(null);
      showToast(result.error.message, 'error');
    }
    setAnalyticsLoading(false);
  };

  onMount(() => {
    void loadAnalytics();
  });

  const handleRangeChange = (range: TimeRange) => {
    const date = resolveStartDate(range);
    setTimeRange(range);
    setStartDate(date);
    void loadAnalytics(date);
  };

  const handleRefresh = () => {
    void loadAnalytics(startDate());
  };

  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  // Stats calculations
  const totalQueues = () => analyticsData()?.summary.totalVisitors ?? 0;

  const completedServices = () => analyticsData()?.summary.completedServices ?? 0;

  const canceledServices = () => analyticsData()?.summary.canceledServices ?? 0;

  const avgWaitTime = () => `${(analyticsData()?.summary.averageWaitTimeMinutes ?? 0).toFixed(1)} menit`;

  const avgServiceTime = () => `${(analyticsData()?.summary.averageServiceTimeMinutes ?? 0).toFixed(1)} menit`;

  const completionRate = () => {
    const total = totalQueues();
    if (total === 0) return '0%';
    return `${((completedServices() / total) * 100).toFixed(1)}%`;
  };

  // Chart data
  const serviceChartData = () => {
    const data = analyticsData();
    if (!data) return { labels: [] as string[], datasets: [] as { label: string; data: number[]; backgroundColor: string[] }[] };
    return {
      labels: data.serviceDistribution.map((s) => s.serviceName),
      datasets: [
        {
          label: 'Jumlah Antrean',
          data: data.serviceDistribution.map((s) => s.count),
          backgroundColor: [
            'rgba(59, 130, 246, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(239, 68, 68, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(236, 72, 153, 0.7)',
          ],
        },
      ],
    };
  };

  const typeChartData = () => {
    const data = analyticsData();
    if (!data) return { labels: [] as string[], datasets: [] as { data: number[]; backgroundColor: string[] }[] };
    return {
      labels: data.queueTypeDistribution.map((t) => t.queueType === 'ONLINE' ? 'Online' : 'Offline'),
      datasets: [
        {
          data: data.queueTypeDistribution.map((t) => t.count),
          backgroundColor: ['rgba(59, 130, 246, 0.7)', 'rgba(245, 158, 11, 0.7)'],
        },
      ],
    };
  };

  const trendChartData = () => {
    const data = analyticsData();
    if (!data) return { labels: [] as string[], datasets: [] as { label: string; data: number[]; borderColor: string; backgroundColor: string; fill: boolean; tension: number }[] };
    return {
      labels: data.dailyTrends.map((d) => format(new Date(d.date), 'dd/MM')),
      datasets: [
        {
          label: 'Antrean per Hari',
          data: data.dailyTrends.map((d) => d.count),
          borderColor: 'rgba(59, 130, 246, 1)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.3,
        },
      ],
    };
  };

  const adminChartData = () => {
    const data = analyticsData();
    if (!data) return { labels: [] as string[], datasets: [] as { label: string; data: number[]; backgroundColor: string }[] };
    return {
      labels: data.adminPerformance.map((a) => a.adminName),
      datasets: [
        {
          label: 'Antrean Dilayani',
          data: data.adminPerformance.map((a) => a.served),
          backgroundColor: 'rgba(16, 185, 129, 0.7)',
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'rgb(156, 163, 175)',
        },
      },
    },
    scales: {
      x: {
        ticks: { color: 'rgb(156, 163, 175)' },
        grid: { color: 'rgba(156, 163, 175, 0.1)' },
      },
      y: {
        ticks: { color: 'rgb(156, 163, 175)' },
        grid: { color: 'rgba(156, 163, 175, 0.1)' },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: 'rgb(156, 163, 175)',
        },
      },
    },
  };

  const handleExport = async (exportFormat: 'json' | 'csv') => {
    setExporting(true);
    const result = await exportData(startDate(), exportFormat);
    setExporting(false);

    if (result.success) {
      const blob = new Blob([result.data.data], { type: result.data.mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.data.filename;
      link.click();
      URL.revokeObjectURL(url);
      showToast(`Data berhasil diekspor sebagai ${exportFormat.toUpperCase()}`, 'success');
    } else {
      showToast(result.error.message, 'error');
    }
  };

  return (
    <div class="space-y-5">
      <MetaTitle>Analitik Antrean - {APP_SHORT}</MetaTitle>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-foreground">
            Analitik Antrean
          </h2>
          <p class="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
            Visualisasi dan laporan antrean PST
          </p>
        </div>
        <div class="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
          <div class="w-full sm:w-[168px]">
            <Select
              options={TIME_RANGES.map(r => ({ value: r.key, label: r.label }))}
              value={timeRange()}
              onChange={(v) => handleRangeChange(v as TimeRange)}
                placeholder="Pilih rentang waktu"
              />
            </div>
            <div class="flex flex-wrap gap-2 no-print">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={analyticsLoading()}
              class="flex h-9 shrink-0 items-center gap-2 px-3"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
              <span>Perbarui Data</span>
            </Button>
            <Button variant="outline" onClick={() => handleExport('csv')} disabled={exporting()} class="h-9 shrink-0 px-3">
              <Download class="mr-2 h-4 w-4" />
              CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport('json')} disabled={exporting()} class="h-9 shrink-0 px-3">
              <Download class="mr-2 h-4 w-4" />
              JSON
            </Button>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div class="text-[0.8125rem] leading-relaxed text-muted-foreground">
          Data terakhir diperbarui:{' '}
          {lastUpdated() ? new Date(lastUpdated() as string).toLocaleString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : (analyticsLoading() ? 'Memuat data awal...' : 'Belum ada data')}
        </div>
      </div>

      {/* Stats Cards */}
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card class="rounded-md border border-input/80 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <CardHeader class="pb-2">
            <CardTitle class="text-sm font-medium">Total Pengunjung</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-semibold">{analyticsLoading() ? '...' : totalQueues()}</div>
            <Show when={!analyticsLoading() && analyticsData()?.queueTypeDistribution && analyticsData()!.queueTypeDistribution.length > 0}>
              <div class="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                <For each={analyticsData()?.queueTypeDistribution ?? []}>
                  {(type) => (
                    <div class="flex justify-between">
                      <span>{type.queueType === 'ONLINE' ? 'Online' : 'Offline'}:</span>
                      <span class="font-medium">{type.count}</span>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </CardContent>
        </Card>

        <Card class="rounded-md border border-input/80 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <CardHeader class="pb-2">
            <CardTitle class="font-medium text-sm">Layanan Selesai</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-semibold">{analyticsLoading() ? '...' : completedServices()}</div>
          </CardContent>
        </Card>

        <Card class="rounded-md border border-input/80 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <CardHeader class="pb-2">
            <CardTitle class="font-medium text-sm">Rata-rata Waktu Tunggu</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-bold">{analyticsLoading() ? '...' : avgWaitTime()}</div>
          </CardContent>
        </Card>

        <Card class="rounded-md border border-input/80 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <CardHeader class="pb-2">
            <CardTitle class="font-medium text-sm">Rata-rata Waktu Layanan</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-bold">{analyticsLoading() ? '...' : avgServiceTime()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Show
        when={!analyticsLoading() && analyticsData()}
        fallback={
          <div class="grid gap-6 lg:grid-cols-2">
            <For each={Array.from({ length: 4 })}>
              {() => (
                <Card class="rounded-md border border-input/80 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
                  <CardContent class="p-5">
                    <div class="h-64 animate-pulse rounded bg-muted" />
                  </CardContent>
                </Card>
              )}
            </For>
          </div>
        }
      >
        <div class="grid gap-6 lg:grid-cols-2">
          {/* Bar Chart: Queue per Service */}
          <Card>
            <CardHeader>
              <CardTitle class="flex items-center gap-2 text-base font-medium">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8V21H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/></svg>
                Distribusi Layanan
              </CardTitle>
              <CardDescription class="text-[0.8125rem] leading-relaxed">Persentase pengunjung berdasarkan jenis layanan</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={serviceChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-muted-foreground">
                      Tidak ada data layanan
                    </div>
                  }
                >
                  <Bar data={serviceChartData()} options={chartOptions} />
                </Show>
              </div>
            </CardContent>
          </Card>

          {/* Pie Chart: Queue Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle class="flex items-center gap-2 text-base font-medium">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
                Tipe Antrean
              </CardTitle>
              <CardDescription>Persentase pengunjung berdasarkan tipe antrean (Online/Offline)</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={typeChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-muted-foreground">
                      Tidak ada data tipe antrean
                    </div>
                  }
                >
                  <Pie data={typeChartData()} options={pieOptions} />
                </Show>
              </div>
            </CardContent>
          </Card>

          {/* Line Chart: Daily Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Tren Layanan per Hari</CardTitle>
              <CardDescription>
                Jumlah antrean per hari berdasarkan status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={trendChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-muted-foreground">
                      Tidak ada data tren harian
                    </div>
                  }
                >
                  <Line data={trendChartData()} options={chartOptions} />
                </Show>
              </div>
            </CardContent>
          </Card>

          {/* Bar Chart: Admin Performance */}
          <Card>
            <CardHeader>
              <CardTitle class="flex items-center gap-2 text-base font-medium">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
                Kinerja Admin
              </CardTitle>
              <CardDescription>Jumlah layanan yang diselesaikan per admin</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={adminChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-muted-foreground">
                      Tidak ada data kinerja admin
                    </div>
                  }
                >
                  <Bar data={adminChartData()} options={chartOptions} />
                </Show>
              </div>
            </CardContent>
          </Card>
        </div>
      </Show>

      {/* Toast Notification */}
      <Show when={toast()}>
        {(t) => (
          <div
            role="alert"
            class={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-3 text-sm font-medium shadow-lg transition-all ${
              t().type === 'success' ? 'bg-green-600 text-white dark:bg-green-500' : 'bg-red-600 text-white dark:bg-red-500'
            }`}
          >
            {t().message}
          </div>
        )}
      </Show>
    </div>
  );
};

export default AnalyticsPage;
