import { Title } from '@solidjs/meta';
import { createEffect, createSignal, onCleanup, Show, For } from 'solid-js';
import { BarChart3, Download, Star, TrendingUp, Award, Calendar } from 'lucide-solid';
import { getAllAdminRatingStats } from '~/server/api/service-ratings';
import { exportStaffPerformanceCSV, type StaffPerformanceExportParams } from '~/server/api/staff-performance-export';
import { APP_SHORT } from '~/lib/constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { useAuth } from '~/lib/auth-context';

interface AdminStats {
  adminId: string;
  adminName: string;
  totalRatings: number;
  averageRating: number;
  ratingDistribution: { rating: number; count: number }[];
  recentFeedback: string[];
}

interface BestStaffQuarterly {
  adminId: string;
  adminName: string;
  quarter: string;
  year: number;
  score: number;
  totalRatings: number;
  averageRating: number;
}

export default function StaffPerformance() {
  const auth = useAuth();
  const [loading, setLoading] = createSignal(true);
  const [stats, setStats] = createSignal<AdminStats[]>([]);
  const [selectedPeriod, setSelectedPeriod] = createSignal<'month' | 'quarter' | 'year'>('month');
  const [exporting, setExporting] = createSignal(false);
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);

  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const result = await getAllAdminRatingStats();
      if (result.success) {
        setStats(result.data);
      }
    } finally {
      setLoading(false);
    }
  };

  let hasLoadedStats = false;
  createEffect(() => {
    if (auth.isLoading) return;
    if (auth.user?.role !== 'SUPERADMIN' && auth.user?.role !== 'VIEWER') {
      setLoading(false);
      return;
    }
    if (hasLoadedStats) return;
    hasLoadedStats = true;
    void fetchStats();
  });

  const calculateQuarterlyBest = (): BestStaffQuarterly | null => {
    const now = new Date();
    const currentQuarter = Math.floor(now.getMonth() / 3) + 1;
    const currentYear = now.getFullYear();

    const qualified = stats().filter((s) => s.totalRatings >= 10);
    if (qualified.length === 0) return null;

    const best = qualified.reduce((prev, current) => {
      const prevScore = prev.averageRating * Math.log(prev.totalRatings + 1);
      const currentScore = current.averageRating * Math.log(current.totalRatings + 1);
      return currentScore > prevScore ? current : prev;
    });

    return {
      adminId: best.adminId,
      adminName: best.adminName,
      quarter: `Q${currentQuarter}`,
      year: currentYear,
      score: best.averageRating * Math.log(best.totalRatings + 1),
      totalRatings: best.totalRatings,
      averageRating: best.averageRating,
    };
  };

  const handleExport = async (format: 'docx' | 'pdf' | 'csv') => {
    setExporting(true);
    try {
      if (format === 'csv') {
        // CSV export via server function
        const period = selectedPeriod();
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const quarter = Math.ceil(month / 3);

        const params: StaffPerformanceExportParams = { period, year };
        if (period === 'month') params.month = month;
        if (period === 'quarter') params.quarter = quarter;

        const result = await exportStaffPerformanceCSV(params);
        
        // Trigger download
        const blob = new Blob([result.content], { type: result.mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else if (format === 'pdf') {
        // PDF via browser print dialog
        window.print();
      } else {
        // DOCX: generate HTML table and download as .doc (MS Word compatible)
        const data = stats();
        if (!data.length) {
          showToast('Tidak ada data untuk diekspor', 'error');
          return;
        }
        const period = selectedPeriod();
        const now = new Date();
        const periodLabel = period === 'month' 
          ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
          : period === 'quarter' 
            ? `${now.getFullYear()}-Q${Math.ceil((now.getMonth() + 1) / 3)}`
            : `${now.getFullYear()}`;

        const html = `
          <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
          <head><meta charset="utf-8"><title>Kinerja Petugas ${periodLabel}</title></head>
          <body>
            <h1>Laporan Kinerja Petugas PST</h1>
            <p>Periode: ${periodLabel}</p>
            <table border="1" cellpadding="4" cellspacing="0">
              <tr><th>Nama Petugas</th><th>Total Rating</th><th>Rata-rata</th><th>Distribusi (1-5)</th></tr>
              ${data.map(s => `<tr><td>${s.adminName}</td><td>${s.totalRatings}</td><td>${s.averageRating.toFixed(2)}</td><td>${s.ratingDistribution.map(d => `${d.rating}★:${d.count}`).join(', ')}</td></tr>`).join('')}
            </table>
            <p><em>Diekspor pada: ${new Date().toLocaleString('id-ID')}</em></p>
          </body></html>`;

        const blob = new Blob([html], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kinerja-petugas-${periodLabel}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch {
      showToast('Gagal mengekspor data', 'error');
    } finally {
      setExporting(false);
    }
  };

  const bestStaff = calculateQuarterlyBest();

  const canAccessAnalytics = () => auth.user?.role === 'SUPERADMIN' || auth.user?.role === 'VIEWER';

  const selectedPeriodLabel = () => {
    const period = selectedPeriod();
    if (period === 'month') return 'Bulanan';
    if (period === 'quarter') return 'Triwulan';
    return 'Tahunan';
  };

  return (
    <>
      <Title>Kinerja Petugas - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
        <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_14%,rgba(247,144,57,0.22),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
        <div class="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div class="flex items-start gap-3">
            <span class="rounded-2xl border border-white/70 bg-white/62 p-3 text-[#A6531F] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]"><BarChart3 class="h-6 w-6" /></span>
            <div>
              <p class="mb-2 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Staff Intelligence</p>
              <h1 class="text-[2.25rem] font-semibold leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Kinerja Petugas</h1>
              <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">
                Pantau performa, rating layanan, dan petugas terbaik PST dalam satu permukaan analitik.
              </p>
            </div>
          </div>
          <div class="flex w-full flex-col gap-2 no-print sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
            <Button variant="outline" class="w-full sm:w-auto" onClick={() => handleExport('csv')} disabled={exporting()}>
              <Download class="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" class="w-full sm:w-auto" onClick={() => handleExport('docx')} disabled={exporting()}>
              <Download class="mr-2 h-4 w-4" />
              Export DOCX
            </Button>
            <Button variant="outline" class="w-full sm:w-auto" onClick={() => handleExport('pdf')} disabled={exporting()}>
              <Download class="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>
        </section>

        <Show when={!auth.isLoading && !canAccessAnalytics()}>
          <Card>
            <CardContent class="py-12 text-center">
              <p class="text-muted-foreground">
                Hanya SUPERADMIN yang dapat melihat kinerja petugas
              </p>
            </CardContent>
          </Card>
        </Show>

        <Show when={canAccessAnalytics() && bestStaff}>
          {(staff) => (
            <Card class="border-2 border-primary/50 bg-primary/5">
              <CardHeader>
                <div class="flex items-center gap-2">
                  <Award class="h-5 w-5 text-primary" />
                  <CardTitle>Petugas PST Terbaik {staff().quarter} {staff().year}</CardTitle>
                </div>
                <CardDescription>
                  Berdasarkan rating rata-rata dan jumlah layanan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 class="text-xl font-semibold text-primary sm:text-2xl">{staff().adminName}</h3>
                    <div class="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground sm:gap-4">
                      <div class="flex items-center gap-1">
                        <Star class="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span class="font-medium">{staff().averageRating.toFixed(2)}</span>
                      </div>
                      <div>{staff().totalRatings} rating</div>
                      <div>Skor: {staff().score.toFixed(2)}</div>
                    </div>
                  </div>
                  <TrendingUp class="h-10 w-10 text-primary opacity-50 sm:h-12 sm:w-12" />
                </div>
              </CardContent>
            </Card>
          )}
        </Show>

        <Show when={canAccessAnalytics()}>
          <div class="grid gap-2 sm:flex sm:flex-wrap sm:gap-3">
            <Button
              class="w-full sm:w-auto"
              variant={selectedPeriod() === 'month' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('month')}
            >
              <Calendar class="mr-2 h-4 w-4" />
              Bulanan
            </Button>
            <Button
              class="w-full sm:w-auto"
              variant={selectedPeriod() === 'quarter' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('quarter')}
            >
              <Calendar class="mr-2 h-4 w-4" />
              Triwulan
            </Button>
            <Button
              class="w-full sm:w-auto"
              variant={selectedPeriod() === 'year' ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod('year')}
            >
              <Calendar class="mr-2 h-4 w-4" />
              Tahunan
            </Button>
          </div>
        </Show>

        <Show when={canAccessAnalytics()}>
          <Card>
            <CardHeader>
              <CardTitle>Statistik Petugas</CardTitle>
              <CardDescription>
                Rating dan performa per petugas (periode: {selectedPeriodLabel()})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Show
                when={!loading() && stats().length > 0}
                fallback={
                  <div class="py-12 text-center text-muted-foreground">
                    {loading() ? 'Memuat data...' : 'Belum ada data rating'}
                  </div>
                }
              >
                <div class="space-y-4">
                  <For each={stats()}>
                    {(admin) => (
                      <div class="rounded-lg border border-input/80 p-4">
                        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div class="min-w-0 flex-1">
                            <h3 class="break-words font-semibold leading-snug">{admin.adminName}</h3>
                            <div class="mt-2 flex flex-wrap items-center gap-3 text-sm sm:gap-4">
                              <div class="flex items-center gap-1">
                                <Star class="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span class="font-medium">{admin.averageRating.toFixed(2)}</span>
                              </div>
                              <Badge variant="secondary">{admin.totalRatings} rating</Badge>
                            </div>
                            <div class="mt-3 grid grid-cols-5 gap-1 sm:gap-2">
                              <For each={[1, 2, 3, 4, 5]}>
                                {(rating) => {
                                  const dist = admin.ratingDistribution.find((d) => d.rating === rating);
                                  const count = dist?.count || 0;
                                  const percentage = admin.totalRatings > 0 ? (count / admin.totalRatings) * 100 : 0;
                                  return (
                                    <div class="min-w-0">
                                      <div class="mb-1 text-xs text-muted-foreground">{rating}★</div>
                                      <div class="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                          class="h-full bg-primary"
                                          style={{ width: `${percentage}%` }}
                                        />
                                      </div>
                                      <div class="mt-1 text-xs text-muted-foreground">{count}</div>
                                    </div>
                                  );
                                }}
                              </For>
                            </div>
                            <Show when={admin.recentFeedback.length > 0}>
                              <div class="mt-3">
                                <p class="text-xs font-medium text-muted-foreground">Feedback Terbaru:</p>
                                <For each={admin.recentFeedback.slice(0, 2)}>
                                  {(feedback) => (
                                    <p class="mt-1 text-xs italic text-muted-foreground">
                                      "{feedback}"
                                    </p>
                                  )}
                                </For>
                              </div>
                            </Show>
                          </div>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </CardContent>
          </Card>
        </Show>
      </div>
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
    </>
  );
}
