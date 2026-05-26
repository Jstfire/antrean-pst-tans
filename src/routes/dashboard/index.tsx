import { A } from '@solidjs/router';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { For, Show, createSignal, onMount, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import { CheckCircle, Hourglass, RefreshCcw, Settings, Users, XCircle } from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { getDashboardStats } from '~/server/api/analytics';
import { getQueueYears } from '~/server/api/queue';
import { APP_SHORT } from '~/lib/constants';
import { Select } from '~/components/ui/select';
import { DATE_RANGE_OPTIONS, periodLabel, yearOptionsFromYears, type PeriodKey } from '~/lib/period-filter';

interface DashboardStats {
  totalToday: number;
  serving: number;
  waiting: number;
  completed: number;
  canceled: number;
  avgWaitTimeMinutes: number | null;
  avgServiceTimeMinutes: number | null;
  dataLastUpdatedAt: string;
}

const DashboardIndex: Component = () => {
  const auth = useAuth();
  const [stats, setStats] = createSignal<DashboardStats | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [lastUpdatedAt, setLastUpdatedAt] = createSignal<string | null>(null);
  const [period, setPeriod] = createSignal<PeriodKey>('today');
  const [queueYearOptions, setQueueYearOptions] = createSignal(yearOptionsFromYears([]));

  const loadStats = async (force = false) => {
    if (force || !stats()) setLoading(true);
    const result = await getDashboardStats(period());
    if (result.success) {
      setStats(result.data);
      setLastUpdatedAt(result.data.dataLastUpdatedAt);
    }
    setLoading(false);
  };

  onMount(() => {
    void loadStats();
    void getQueueYears().then((years) => setQueueYearOptions(yearOptionsFromYears(years))).catch(() => setQueueYearOptions([]));
  });

  const formattedUpdatedAt = () => lastUpdatedAt()
    ? new Intl.DateTimeFormat('id-ID', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).format(new Date(lastUpdatedAt() as string))
    : loading() && !stats() ? 'Memuat data awal...' : 'Belum ada data';

  const changePeriod = (value: PeriodKey) => {
    setPeriod(value);
    setLoading(true);
    void getDashboardStats(value).then((result) => {
      if (result.success) {
        setStats(result.data);
        setLastUpdatedAt(result.data.dataLastUpdatedAt);
      }
      setLoading(false);
    });
  };

  const value = (n: number | null | undefined) => (loading() && !stats() ? '...' : String(n ?? 0));
  const minutes = (n: number | null | undefined) => (loading() && !stats() ? '...' : String(n ?? 0));

  const metricCards = () => [
    {
      title: 'Antrean Menunggu',
      value: value(stats()?.waiting),
      description: 'Pengunjung yang sedang menunggu layanan',
      icon: Hourglass,
      href: '/dashboard/antrean',
      buttonClass: 'text-accent hover:text-muted',
      iconClass: 'text-accent',
    },
    {
      title: 'Sedang Dilayani',
      value: value(stats()?.serving),
      description: 'Pengunjung yang sedang dalam proses layanan',
      icon: Users,
      href: '/dashboard/antrean#serving',
      buttonClass: 'text-primary hover:text-muted',
      iconClass: 'text-primary',
    },
    {
      title: 'Selesai Dilayani',
      value: value(stats()?.completed),
      description: `Layanan yang telah selesai (${periodLabel(period()).toLowerCase()})`,
      icon: CheckCircle,
      href: '/dashboard/semua-antrean?status=COMPLETED',
      buttonClass: 'text-green-500 hover:text-muted',
      iconClass: 'text-green-500',
    },
    {
      title: 'Dibatalkan',
      value: value(stats()?.canceled),
      description: `Antrean yang dibatalkan (${periodLabel(period()).toLowerCase()})`,
      icon: XCircle,
      href: '/dashboard/semua-antrean?status=CANCELED',
      buttonClass: 'text-destructive hover:text-muted',
      iconClass: 'text-destructive',
    },
  ];

  return (
    <>
      <Title>Dashboard - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="w-full space-y-6 px-3 py-4 sm:px-5 lg:px-6">
      <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_20%_20%,rgba(247,144,57,0.24),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[radial-gradient(circle_at_20%_20%,rgba(247,144,57,0.14),transparent_22rem),linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
        <div class="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#F79039]/25 blur-3xl" />
        <div class="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Command Center</p>
            <h1 class="text-[2.35rem] font-semibold leading-none tracking-[-0.065em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Dashboard PST</h1>
            <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">Pantau ritme layanan hari ini dari satu ruang kerja visual yang hangat, ringkas, dan mudah dipindai.</p>
          </div>
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Select options={DATE_RANGE_OPTIONS} value={period()} onChange={(v) => changePeriod(v as PeriodKey)} class="w-full sm:w-[160px]" />
          <Select options={queueYearOptions()} value={period()} onChange={(v) => changePeriod(v as PeriodKey)} class="w-full sm:w-[160px]" placeholder="Pilih Tahun" ariaLabel="Filter tahun antrean" />
          <Button
            onClick={() => loadStats(true)}
            disabled={loading()}
            class="flex items-center gap-2 bg-[var(--primary)] transition-colors duration-200 hover:bg-orange-800"
            aria-label="Perbarui data statistik"
          >
            <RefreshCcw class={`h-4 w-4 ${loading() ? 'animate-spin' : ''}`} />
            <span>Perbarui Data</span>
          </Button>
        </div>
      </div>

        <div class="relative mt-4 inline-flex rounded-full border border-white/70 bg-white/58 px-3 py-1.5 text-xs font-semibold text-[#765541] backdrop-blur dark:border-white/10 dark:bg-white/[0.05] dark:text-[#D9B79E]">
          Data {periodLabel(period())} · diperbarui: {formattedUpdatedAt()}
        </div>
      </section>

      <Show
        when={stats() || !loading()}
        fallback={
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <For each={[1, 2, 3, 4]}>
              {() => <div class="h-40 animate-pulse rounded-xl border bg-muted" />}
            </For>
          </div>
        }
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <For each={metricCards()}>
            {(stat) => (
              <Card class="h-full overflow-hidden border border-input/80 bg-card text-card-foreground shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-all duration-200 hover:shadow-[0_8px_20px_-12px_rgba(36,24,16,0.45)]">
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle class="text-sm font-medium text-foreground">{stat.title}</CardTitle>
                  <stat.icon class={`h-5 w-5 ${stat.iconClass}`} />
                </CardHeader>
                <CardContent>
                  <div class="text-2xl font-semibold text-foreground md:text-[1.75rem]">{stat.value}</div>
                  <p class="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">{stat.description}</p>
                </CardContent>
                <CardFooter class="mt-auto pt-2">
                  <A href={stat.href} class="w-full">
                    <Button variant="ghost" class={`w-full justify-start p-2 text-[0.75rem] ${stat.buttonClass}`}>Lihat Detail</Button>
                  </A>
                </CardFooter>
              </Card>
            )}
          </For>
        </div>

        <div class="mt-6 grid gap-6 md:grid-cols-2">
          <Card class="overflow-hidden border border-input/80 bg-card text-card-foreground shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-all duration-200 hover:shadow-[0_8px_20px_-12px_rgba(36,24,16,0.45)]">
            <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle class="text-sm font-medium text-foreground">Rata-rata Waktu Tunggu</CardTitle>
              <RefreshCcw class="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-semibold text-accent md:text-3xl">
                {minutes(stats()?.avgWaitTimeMinutes)} <span class="text-sm font-normal text-muted-foreground">menit</span>
              </div>
              <p class="mt-1 text-muted-foreground text-xs">Waktu rata-rata pengunjung menunggu sebelum dilayani</p>
            </CardContent>
          </Card>
          <Card class="overflow-hidden border border-input/80 bg-card text-card-foreground shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-all duration-200 hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
            <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle class="text-base font-semibold text-foreground">Rata-rata Waktu Layanan</CardTitle>
              <RefreshCcw class="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-semibold text-primary md:text-3xl">
                {minutes(stats()?.avgServiceTimeMinutes)} <span class="text-sm font-normal text-muted-foreground">menit</span>
              </div>
              <p class="mt-1 text-muted-foreground text-xs">Durasi rata-rata layanan per pengunjung</p>
            </CardContent>
          </Card>
        </div>

        <Show when={!auth.isLoading && auth.user?.role === 'SUPERADMIN'}>
          <div class="mt-6 grid gap-6 md:grid-cols-2">
            <Card class="overflow-hidden border border-input/80 bg-card text-card-foreground shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-all duration-200 hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
              <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle class="text-base font-semibold text-foreground">Total Pengunjung Hari Ini</CardTitle>
                <Users class="h-5 w-5 text-info" />
              </CardHeader>
              <CardContent>
                <div class="text-2xl font-semibold text-info md:text-3xl">
                  {value(stats()?.totalToday)} <span class="text-sm font-normal text-muted-foreground">pengunjung</span>
                </div>
                <p class="mt-1 text-muted-foreground text-xs">Jumlah total pengunjung pada periode {periodLabel(period()).toLowerCase()}</p>
              </CardContent>
            </Card>
            <Card class="overflow-hidden border border-input/80 bg-card text-card-foreground shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-all duration-200 hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
              <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle class="text-base font-semibold text-foreground">Pengaturan Sistem</CardTitle>
                <Settings class="h-5 w-5 text-info" />
              </CardHeader>
              <CardContent>
                <p class="mb-3 text-muted-foreground text-xs">Akses cepat ke halaman konfigurasi sistem</p>
                <div class="flex flex-wrap gap-2">
                  <A href="/dashboard/layanan"><Button variant="outline" size="sm" class="text-xs">Kelola Layanan</Button></A>
                  <A href="/dashboard/kelola-akses"><Button variant="outline" size="sm" class="text-xs">Kelola Akses</Button></A>
                  <A href="/dashboard/kode-qr"><Button variant="outline" size="sm" class="text-xs">QR Code</Button></A>
                  <A href="/dashboard/analisis"><Button variant="outline" size="sm" class="text-xs">Analisis</Button></A>
                  <A href="/dashboard/ui-showcase"><Button variant="outline" size="sm" class="text-xs">UI Showcase</Button></A>
                </div>
              </CardContent>
            </Card>
          </div>
        </Show>

        <div class="mt-6">
          <Card class="overflow-hidden border border-input/80 bg-card text-card-foreground shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)] transition-all duration-200 hover:shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
            <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle class="text-base font-semibold text-foreground">Panduan Pengguna</CardTitle>
              <Users class="h-5 w-5 text-info" />
            </CardHeader>
            <CardContent>
              <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <For each={[
                  ['Cara Melihat Antrean', 'Klik tombol “Lihat Detail” pada kartu Antrean Menunggu untuk melihat daftar antrean saat ini.'],
                  ['Cara Melayani Pengunjung', 'Pilih pengunjung dari daftar antrean dan klik tombol “Mulai Layanan” untuk memulai proses layanan.'],
                  ['Cara Menyelesaikan Layanan', 'Setelah selesai melayani pengunjung, klik tombol “Selesaikan” untuk menandai layanan sebagai selesai.'],
                  ['Memperbarui Data', 'Klik tombol “Perbarui Data” di pojok kanan atas untuk memuat ulang data terbaru.'],
                  ['Melihat Riwayat', 'Gunakan halaman “Selesai Dilayani” untuk melihat riwayat layanan yang sudah selesai.'],
                  ['Bantuan', 'Jika Anda memerlukan bantuan lebih lanjut, hubungi administrator sistem.'],
                ]}>
                  {(item) => (
                    <div class="rounded-[1rem] border border-[#EBC7A8]/70 bg-white/72 p-3 shadow-[0_10px_32px_-28px_rgba(92,44,12,0.65)] backdrop-blur transition-all duration-200 hover:bg-[#FFF4EA]/80 hover:shadow-[0_14px_36px_-28px_rgba(92,44,12,0.78)] dark:border-white/10 dark:bg-white/[0.045] dark:hover:bg-white/[0.07]">
                      <h4 class="mb-2 text-sm font-medium text-foreground">{item[0]}</h4>
                      <p class="text-muted-foreground text-xs">{item[1]}</p>
                    </div>
                  )}
                </For>
              </div>
            </CardContent>
          </Card>
        </div>
      </Show>
    </div>
    </>
  );
};

export default DashboardIndex;
