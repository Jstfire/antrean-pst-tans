import { createSignal, createResource, Show, For, onMount, type Component } from 'solid-js';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { getAnalytics, exportData } from '~/server/api/analytics';
import { Chart, Title, Tooltip, Legend, Colors, Filler } from 'chart.js';
import { Bar, Pie, Line } from 'solid-chartjs';
import { BarChart3, PieChart, TrendingUp, Download, Users, Clock, CheckCircle, Timer } from 'lucide-solid';
import { format, subDays } from 'date-fns';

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
  serviceDistribution: ServiceDistribution[];
  queueTypeDistribution: QueueTypeDistribution[];
  dailyTrends: DailyTrend[];
  adminPerformance: AdminPerformance[];
}

const AnalyticsPage: Component = () => {
  const [startDate, setStartDate] = createSignal(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [exporting, setExporting] = createSignal(false);

  const [analyticsData, { refetch }] = createResource(
    () => startDate(),
    async (date) => {
      const result = await getAnalytics(date);
      if (result.success) {
        return result.data;
      }
      return null;
    }
  );

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Stats calculations
  const totalQueues = () => {
    const data = analyticsData();
    if (!data) return 0;
    return data.dailyTrends.reduce((sum, d) => sum + d.count, 0);
  };

  const avgWaitTime = () => {
    const data = analyticsData();
    if (!data || data.adminPerformance.length === 0) return '-';
    const validPerfs = data.adminPerformance.filter((p) => p.avgServiceTimeMinutes !== null);
    if (validPerfs.length === 0) return '-';
    const avg = validPerfs.reduce((sum, p) => sum + (p.avgServiceTimeMinutes ?? 0), 0) / validPerfs.length;
    return `${avg.toFixed(1)} menit`;
  };

  const avgServiceTime = () => {
    const data = analyticsData();
    if (!data || data.adminPerformance.length === 0) return '-';
    const validPerfs = data.adminPerformance.filter((p) => p.avgServiceTimeMinutes !== null);
    if (validPerfs.length === 0) return '-';
    const avg = validPerfs.reduce((sum, p) => sum + (p.avgServiceTimeMinutes ?? 0), 0) / validPerfs.length;
    return `${avg.toFixed(1)} menit`;
  };

  const completionRate = () => {
    const data = analyticsData();
    if (!data) return '-';
    const total = totalQueues();
    if (total === 0) return '0%';
    const completed = data.adminPerformance.reduce((sum, p) => sum + p.served, 0);
    return `${((completed / total) * 100).toFixed(1)}%`;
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
    <div class="space-y-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Analitik
          </h2>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Statistik dan analisis data antrean
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <Input
            type="date"
            value={startDate()}
            onInput={(e) => setStartDate(e.currentTarget.value)}
            class="w-auto"
          />
          <Button variant="outline" onClick={() => handleExport('json')} disabled={exporting()}>
            <Download class="mr-2 h-4 w-4" />
            JSON
          </Button>
          <Button variant="outline" onClick={() => handleExport('csv')} disabled={exporting()}>
            <Download class="mr-2 h-4 w-4" />
            CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent class="flex items-center gap-4 p-6">
            <div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <BarChart3 class="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Total Antrean</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {analyticsData.loading ? '...' : totalQueues()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="flex items-center gap-4 p-6">
            <div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Clock class="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Rata-rata Waktu Tunggu</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {analyticsData.loading ? '...' : avgWaitTime()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="flex items-center gap-4 p-6">
            <div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <Timer class="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Rata-rata Waktu Layanan</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {analyticsData.loading ? '...' : avgServiceTime()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="flex items-center gap-4 p-6">
            <div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <CheckCircle class="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Tingkat Penyelesaian</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {analyticsData.loading ? '...' : completionRate()}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Show
        when={!analyticsData.loading && analyticsData()}
        fallback={
          <div class="grid gap-6 lg:grid-cols-2">
            <For each={Array.from({ length: 4 })}>
              {() => (
                <Card>
                  <CardContent class="p-6">
                    <div class="h-64 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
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
              <CardTitle class="flex items-center gap-2 text-base">
                <BarChart3 class="h-4 w-4" />
                Antrean per Layanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={serviceChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-gray-400">
                      Tidak ada data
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
              <CardTitle class="flex items-center gap-2 text-base">
                <PieChart class="h-4 w-4" />
                Distribusi Tipe Antrean
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={typeChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-gray-400">
                      Tidak ada data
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
              <CardTitle class="flex items-center gap-2 text-base">
                <TrendingUp class="h-4 w-4" />
                Tren Harian (30 Hari Terakhir)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={trendChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-gray-400">
                      Tidak ada data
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
              <CardTitle class="flex items-center gap-2 text-base">
                <Users class="h-4 w-4" />
                Performa Admin
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Show
                  when={adminChartData().labels.length > 0}
                  fallback={
                    <div class="flex h-full items-center justify-center text-sm text-gray-400">
                      Tidak ada data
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
            class={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
              t().type === 'success' ? 'bg-green-600' : 'bg-red-600'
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
