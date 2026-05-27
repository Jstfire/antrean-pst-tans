import { createSignal, Show, For, onCleanup, onMount, type Component } from 'solid-js';
import { Title as MetaTitle } from '@solidjs/meta';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Select } from '~/components/ui/select';
import { getAnalytics, exportData } from '~/server/api/analytics';
import { getQueueYears } from '~/server/api/queue';
import { Chart, Title, Tooltip, Legend, Colors, Filler } from 'chart.js';
import { Bar, Pie, Line } from 'solid-chartjs';
import { Download } from 'lucide-solid';
import { format } from 'date-fns';
import { APP_SHORT } from '~/lib/constants';
import { useAuth } from '~/lib/auth-context';
import { DATE_RANGE_OPTIONS, resolvePeriodBounds, periodLabel, yearOptionsFromYears, type PeriodKey } from '~/lib/period-filter';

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

const AnalyticsPage: Component = () => {
  const auth = useAuth();
  const [timeRange, setTimeRange] = createSignal<PeriodKey>('month');
  const [queueYearOptions, setQueueYearOptions] = createSignal(yearOptionsFromYears([]));
  const [bounds, setBounds] = createSignal(resolvePeriodBounds('month'));
  const [lastUpdated, setLastUpdated] = createSignal<string | null>(null);
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [exporting, setExporting] = createSignal(false);

  const [analyticsData, setAnalyticsData] = createSignal<AnalyticsResult | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = createSignal(true);
  const canAccessAnalytics = () => auth.user?.role === 'SUPERADMIN' || auth.user?.role === 'VIEWER';

  const loadAnalytics = async (rangeBounds = bounds()) => {
    if (!canAccessAnalytics()) {
      setAnalyticsData(null);
      setLastUpdated(null);
      setAnalyticsLoading(false);
      return;
    }
    setAnalyticsLoading(true);
    const result = await getAnalytics(rangeBounds.dateFrom, rangeBounds.dateTo);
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
    if (canAccessAnalytics()) {
      void loadAnalytics();
      void getQueueYears().then((years) => setQueueYearOptions(yearOptionsFromYears(years))).catch(() => setQueueYearOptions([]));
    } else {
      setAnalyticsLoading(false);
    }
  });

  const handleRangeChange = (range: PeriodKey) => {
    const nextBounds = resolvePeriodBounds(range);
    setTimeRange(range);
    setBounds(nextBounds);
    void loadAnalytics(nextBounds);
  };

  const handleRefresh = () => {
    void loadAnalytics(bounds());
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

  const avgWaitTime = () => `${(analyticsData()?.summary.averageWaitTimeMinutes ?? 0).toFixed(1)} menit`;

  const avgServiceTime = () => `${(analyticsData()?.summary.averageServiceTimeMinutes ?? 0).toFixed(1)} menit`;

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
            'rgba(201, 107, 44, 0.82)',
            'rgba(247, 144, 57, 0.78)',
            'rgba(154, 78, 30, 0.76)',
            'rgba(118, 85, 65, 0.72)',
            'rgba(217, 121, 53, 0.72)',
            'rgba(191, 86, 35, 0.70)',
          ],
          borderColor: 'rgba(255, 245, 236, 0.82)',
          borderWidth: 1,
          borderRadius: 10,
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
          backgroundColor: ['rgba(201, 107, 44, 0.84)', 'rgba(247, 144, 57, 0.72)'],
          borderColor: ['rgba(255, 245, 236, 0.86)', 'rgba(255, 245, 236, 0.86)'],
          borderWidth: 2,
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
          borderColor: 'rgba(201, 107, 44, 1)',
          backgroundColor: 'rgba(247, 144, 57, 0.16)',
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
          backgroundColor: 'rgba(201, 107, 44, 0.78)',
          borderColor: 'rgba(255, 245, 236, 0.82)',
          borderWidth: 1,
          borderRadius: 10,
        },
      ],
    };
  };

  const statCardClass = 'overflow-hidden rounded-[1.35rem] border border-[#EBC7A8]/75 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(255,244,234,0.82))] shadow-[0_20px_58px_-46px_rgba(92,44,12,0.9)] ring-1 ring-white/65 backdrop-blur dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(43,26,17,0.78),rgba(24,16,12,0.84))] dark:ring-white/5';
  const chartCardClass = 'overflow-hidden rounded-[1.5rem] border border-[#EBC7A8]/75 bg-[radial-gradient(circle_at_top_left,rgba(247,144,57,0.12),transparent_18rem),linear-gradient(135deg,rgba(255,255,255,0.94),rgba(255,247,239,0.86))] shadow-[0_24px_70px_-52px_rgba(92,44,12,0.9)] ring-1 ring-white/70 backdrop-blur dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(247,144,57,0.12),transparent_18rem),linear-gradient(135deg,rgba(38,23,15,0.88),rgba(18,12,9,0.92))] dark:ring-white/5';
  const chartBoxClass = 'h-72 min-w-[32rem] sm:min-w-0';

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
    const result = await exportData(bounds().dateFrom, exportFormat, bounds().dateTo);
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
    <div class="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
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
      <Show when={auth.isLoading || canAccessAnalytics()} fallback={
        <Card class="rounded-[1.5rem] border border-[#EBC7A8]/75 bg-white/82 p-6 shadow-[0_20px_58px_-46px_rgba(92,44,12,0.9)] dark:border-white/10 dark:bg-white/[0.06]">
          <CardTitle class="text-xl font-semibold text-[#3B2417] dark:text-[#FFF1E6]">Akses analitik dibatasi</CardTitle>
          <CardDescription class="mt-2 text-[#765541] dark:text-[#D9B79E]">Role ADMIN hanya dapat mengakses menu operasional. Gunakan role VIEWER atau SUPERADMIN untuk membuka menu analitik.</CardDescription>
        </Card>
      }>
      <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_14%,rgba(247,144,57,0.22),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
        <div class="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Insight Room</p>
            <h2 class="text-[2.25rem] font-semibold leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">
              Analitik Antrean
            </h2>
            <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">
              Visualisasi tren, kinerja layanan, dan ringkasan operasional PST dalam satu panel analitik.
            </p>
          </div>
        <div class="w-full rounded-[1.25rem] border border-white/70 bg-white/56 p-2 shadow-[0_18px_54px_-42px_rgba(92,44,12,0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055] sm:w-auto lg:min-w-[28rem]">
          <div class="grid w-full gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
            <Select
              options={[...DATE_RANGE_OPTIONS, ...queueYearOptions()]}
              value={timeRange()}
              onChange={(v) => handleRangeChange(v as PeriodKey)}
              placeholder="Pilih periode"
              ariaLabel="Filter periode analitik antrean"
            />
            <Button
              onClick={handleRefresh}
              disabled={analyticsLoading()}
              class="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[0.95rem] bg-gradient-to-r from-[#E78A42] to-[#B8551F] px-3.5 font-semibold text-white shadow-[0_16px_34px_-22px_rgba(184,85,31,0.85)] transition hover:from-[#D97832] hover:to-[#A94718] sm:w-auto"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
              <span>Perbarui</span>
            </Button>
            <div class="grid grid-cols-2 gap-2 no-print sm:flex sm:items-center">
              <Button variant="outline" onClick={() => handleExport('csv')} disabled={exporting()} class="min-h-11 shrink-0 rounded-[0.95rem] px-3">
                <Download class="mr-2 h-4 w-4" />
                CSV
              </Button>
              <Button variant="outline" onClick={() => handleExport('json')} disabled={exporting()} class="min-h-11 shrink-0 rounded-[0.95rem] px-3">
                <Download class="mr-2 h-4 w-4" />
                JSON
              </Button>
            </div>
          </div>
        </div>
      </div>

        <div class="mt-4 inline-flex rounded-full border border-white/70 bg-white/58 px-3 py-1.5 text-xs font-semibold text-[#765541] backdrop-blur dark:border-white/10 dark:bg-white/[0.05] dark:text-[#D9B79E]">
          Data {periodLabel(timeRange())} · diperbarui:{' '}
          {lastUpdated() ? new Date(lastUpdated() as string).toLocaleString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : (analyticsLoading() ? 'Memuat data awal...' : 'Belum ada data')}
        </div>
      </section>

      {/* Stats Cards */}
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card class={statCardClass}>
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

        <Card class={statCardClass}>
          <CardHeader class="pb-2">
            <CardTitle class="font-medium text-sm">Layanan Selesai</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-semibold">{analyticsLoading() ? '...' : completedServices()}</div>
          </CardContent>
        </Card>

        <Card class={statCardClass}>
          <CardHeader class="pb-2">
            <CardTitle class="font-medium text-sm">Rata-rata Waktu Tunggu</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-semibold">{analyticsLoading() ? '...' : avgWaitTime()}</div>
          </CardContent>
        </Card>

        <Card class={statCardClass}>
          <CardHeader class="pb-2">
            <CardTitle class="font-medium text-sm">Rata-rata Waktu Layanan</CardTitle>
          </CardHeader>
          <CardContent class="pt-0">
            <div class="text-2xl font-semibold">{analyticsLoading() ? '...' : avgServiceTime()}</div>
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
                <Card class={chartCardClass}>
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
          <Card class={chartCardClass}>
            <CardHeader>
              <CardTitle class="flex items-center gap-2 text-base font-medium">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8V21H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/></svg>
                Distribusi Layanan
              </CardTitle>
              <CardDescription class="text-[0.8125rem] leading-relaxed">Persentase pengunjung berdasarkan jenis layanan</CardDescription>
            </CardHeader>
            <CardContent class="overflow-x-auto">
              <div class={chartBoxClass}>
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
          <Card class={chartCardClass}>
            <CardHeader>
              <CardTitle class="flex items-center gap-2 text-base font-medium">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
                Tipe Antrean
              </CardTitle>
              <CardDescription>Persentase pengunjung berdasarkan tipe antrean (Online/Offline)</CardDescription>
            </CardHeader>
            <CardContent class="overflow-x-auto">
              <div class="h-72 min-w-[20rem] sm:min-w-0">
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
          <Card class={chartCardClass}>
            <CardHeader>
              <CardTitle class="text-base font-medium">Tren Layanan per Hari</CardTitle>
              <CardDescription>
                Jumlah antrean per hari berdasarkan status
              </CardDescription>
            </CardHeader>
            <CardContent class="overflow-x-auto">
              <div class={chartBoxClass}>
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
          <Card class={chartCardClass}>
            <CardHeader>
              <CardTitle class="flex items-center gap-2 text-base font-medium">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
                Kinerja Petugas
              </CardTitle>
              <CardDescription>Jumlah layanan yang diselesaikan per petugas</CardDescription>
            </CardHeader>
            <CardContent class="overflow-x-auto">
              <div class={chartBoxClass}>
                <Show
                  when={adminChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-muted-foreground">
                      Tidak ada data kinerja petugas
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
