import { Title, Meta } from '@solidjs/meta';
import { createSignal, createEffect, onMount, Show } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import { recordSkdLinkClick, trackQueue, updateSkdStatus } from '~/server/api/visitor';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { ORG_NAME } from '~/lib/constants';
import { SKD_CONFIG } from '~/lib/skd-config';
import { getSkdConfigAction } from '~/server/api/skd-config';

interface TrackingData {
  id: string;
  queueNumber: number;
  status: 'WAITING' | 'SERVING' | 'COMPLETED' | 'CANCELED';
  queueType: 'ONLINE' | 'OFFLINE';
  serviceName: string;
  adminId: string | null;
  adminName: string | null;
  createdAt: Date;
  startTime: Date | null;
  endTime: Date | null;
  filledSKD: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  WAITING: 'Menunggu',
  SERVING: 'Sedang Dilayani',
  COMPLETED: 'Selesai',
  CANCELED: 'Dibatalkan',
};

const STATUS_COLORS: Record<string, string> = {
  WAITING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  SERVING: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  COMPLETED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  CANCELED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export default function TrackQueuePage() {
  const [searchParams] = useSearchParams();
  const { theme, toggleTheme } = useTheme();

  const initialTrackingId: string = Array.isArray(searchParams.id) ? searchParams.id[0] ?? '' : searchParams.id ?? '';
  const [trackingId, setTrackingId] = createSignal<string>(initialTrackingId);
  const [trackingData, setTrackingData] = createSignal<TrackingData | null>(null);
  const [isLoading, setIsLoading] = createSignal(false);
  const [error, setError] = createSignal('');
  const [notFound, setNotFound] = createSignal(false);
  const [markingSkd, setMarkingSkd] = createSignal(false);
  const [skdYear, setSkdYear] = createSignal(SKD_CONFIG.year);
  const [skdUrl, setSkdUrl] = createSignal(SKD_CONFIG.url);

  const fetchTracking = async (id?: string) => {
    const searchId = id ?? trackingId();
    if (!searchId.trim()) return;

    setIsLoading(true);
    setError('');
    setNotFound(false);

    try {
      const response = await trackQueue(searchId);
      if (response.success) {
        if (response.data) {
          setTrackingData({
            id: response.data.id,
            queueNumber: response.data.queueNumber,
            status: response.data.status,
            queueType: response.data.queueType,
            serviceName: response.data.serviceName,
            adminId: response.data.adminId,
            adminName: response.data.adminName,
            createdAt: new Date(response.data.createdAt),
            startTime: response.data.startTime ? new Date(response.data.startTime) : null,
            endTime: response.data.endTime ? new Date(response.data.endTime) : null,
            filledSKD: response.data.filledSKD,
          });
        } else {
          setTrackingData(null);
          setNotFound(true);
        }
      } else {
        setError(response.error?.message ?? 'Gagal melacak antrean');
      }
    } catch {
      setError('Terjadi kesalahan jaringan');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch if ID is in URL params
  createEffect(() => {
    const id = searchParams.id;
    if (id && typeof id === 'string' && id.trim().length > 0) {
      setTrackingId(id);
      fetchTracking(id);
    }
  });

  onMount(async () => {
    const result = await getSkdConfigAction();
    if (result.success) {
      setSkdYear(result.data.year);
      setSkdUrl(result.data.url);
    }
  });

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    fetchTracking();
  };

  const ratingUrl = () => {
    const data = trackingData();
    if (!data?.adminId) return '';
    const params = new URLSearchParams({ queueId: data.id, adminId: data.adminId, adminName: data.adminName || 'Petugas' });
    return `/penilaian-layanan?${params.toString()}`;
  };

  const markSkdFilled = async () => {
    const data = trackingData();
    if (!data || data.filledSKD) return;

    setMarkingSkd(true);
    setError('');
    try {
      const response = await updateSkdStatus(data.id, true);
      if (response.success) {
        setTrackingData({ ...data, filledSKD: true });
      } else {
        setError(response.error.message || 'Gagal memperbarui status SKD');
      }
    } catch {
      setError('Terjadi kesalahan saat memperbarui status SKD');
    } finally {
      setMarkingSkd(false);
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const getEstimatedWait = (): string => {
    const data = trackingData();
    if (!data || data.status !== 'WAITING') return '-';
    // Rough estimate: 10 minutes per queue position
    // Position is approximated from queue number context
    return '~10 menit per antrean';
  };

  return (
    <>
      <Title>Status Antrean - PST {ORG_NAME}</Title>
      <Meta name="description" content={`Cek status nomor antrean layanan PST ${ORG_NAME}. Pantau posisi antrean Anda secara real-time.`} />
      <div class="relative flex min-h-screen items-start justify-center overflow-hidden bg-background px-3 py-5 sm:items-center sm:px-4 sm:py-8">
        <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.24),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(120,53,15,0.18),transparent_36%)]" />
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-3 top-3 z-10 rounded-full border border-white/45 bg-white/70 p-2 text-muted-foreground shadow-lg shadow-orange-950/10 backdrop-blur-xl hover:bg-white/90 dark:border-white/10 dark:bg-zinc-950/70 dark:hover:bg-zinc-900/90 sm:right-4 sm:top-4"
          aria-label="Ganti tema"
        >
          <Show
            when={theme() === 'dark'}
            fallback={
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            }
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </Show>
        </button>

        <div class="relative w-full max-w-md space-y-4 pt-10 sm:space-y-5 sm:pt-0">
          {/* Search form */}
          <Card class="overflow-hidden border-white/45 bg-white/78 shadow-[0_24px_80px_-40px_rgba(120,53,15,0.55)] backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/72">
            <CardHeader class="px-4 pt-5 text-center sm:px-6 sm:pt-6">
              <div class="mx-auto mb-2 inline-flex rounded-full border border-orange-200/70 bg-orange-50/80 px-3 py-1 text-xs font-semibold text-orange-800 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-200">
                Pelacakan Pengunjung
              </div>
              <CardTitle class="text-2xl font-semibold tracking-[-0.02em] text-primary">Status Antrean</CardTitle>
              <CardDescription>{ORG_NAME}</CardDescription>
            </CardHeader>
            <CardContent class="px-4 pb-5 sm:px-6 sm:pb-6">
              <form onSubmit={handleSubmit} class="space-y-4">
                <Input
                  id="tracking-id"
                  label="Tracking ID"
                  type="text"
                  placeholder="Masukkan tracking ID"
                  value={trackingId()}
                  onInput={(e) => setTrackingId(e.currentTarget.value)}
                  disabled={isLoading()}
                />
                <Button
                  type="submit"
                  class="w-full"
                  disabled={isLoading() || !trackingId().trim()}
                >
                  <Show when={isLoading()} fallback="Lacak">
                    <svg class="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Mencari...
                  </Show>
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Error */}
          <Show when={error()}>
            <Card>
              <CardContent class="p-4">
                <div class="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
                  {error()}
                </div>
              </CardContent>
            </Card>
          </Show>

          {/* Not found */}
          <Show when={notFound()}>
            <Card>
              <CardContent class="p-6 text-center">
                <p class="text-muted-foreground">
                  Antrean tidak ditemukan. Pastikan tracking ID sudah benar.
                </p>
              </CardContent>
            </Card>
          </Show>

          {/* Tracking result */}
          <Show when={trackingData()}>
            {(data) => (
              <Card class="overflow-hidden border-white/45 bg-white/78 shadow-[0_24px_80px_-40px_rgba(120,53,15,0.55)] backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/72">
                <CardContent class="space-y-4 p-4 sm:p-6 md:space-y-5 md:p-8">
                  {/* Queue number */}
                  <div class="text-center">
                    <p class="text-sm text-muted-foreground">Nomor Antrean Anda</p>
                    <p class="text-5xl font-black text-accent">
                      {String(data().queueNumber).padStart(3, '0')}
                    </p>
                  </div>

                  {/* Status badge */}
                  <div class="flex justify-center">
                    <span
                      class={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[data().status] ?? ''}`}
                    >
                      {STATUS_LABELS[data().status] ?? data().status}
                    </span>
                  </div>

                  {/* Details */}
                  <div class="space-y-3 rounded-[1.25rem] border border-orange-100/80 bg-orange-50/55 p-3 dark:border-orange-500/15 dark:bg-orange-500/10 sm:p-4">
                    <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                      <span class="text-sm text-muted-foreground">Layanan</span>
                      <span class="text-sm font-medium text-foreground sm:text-right">{data().serviceName}</span>
                    </div>
                    <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                      <span class="text-sm text-muted-foreground">Tipe Antrean</span>
                      <span class="text-sm font-medium text-foreground sm:text-right">{data().queueType === 'ONLINE' ? 'Online' : 'Offline'}</span>
                    </div>
                    <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                      <span class="text-sm text-muted-foreground">Waktu Daftar</span>
                      <span class="text-sm font-medium text-foreground sm:text-right">{formatTime(data().createdAt)}</span>
                    </div>
                    <Show when={data().startTime}>
                      {(startTime) => (
                        <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                          <span class="text-sm text-muted-foreground">Mulai Dilayani</span>
                          <span class="text-sm font-medium text-foreground sm:text-right">{formatTime(startTime())}</span>
                        </div>
                      )}
                    </Show>
                    <Show when={data().endTime}>
                      {(endTime) => (
                        <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                          <span class="text-sm text-muted-foreground">Selesai</span>
                          <span class="text-sm font-medium text-foreground sm:text-right">{formatTime(endTime())}</span>
                        </div>
                      )}
                    </Show>
                    <Show when={data().adminName}>
                      {(adminName) => (
                        <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                          <span class="text-sm text-muted-foreground">Petugas</span>
                          <span class="text-sm font-medium text-foreground sm:text-right">{adminName()}</span>
                        </div>
                      )}
                    </Show>
                    <Show when={data().status === 'WAITING'}>
                      <div class="grid gap-0.5 sm:flex sm:justify-between sm:gap-4">
                        <span class="text-sm text-muted-foreground">Estimasi Waktu Tunggu</span>
                        <span class="text-sm font-medium text-foreground sm:text-right">{getEstimatedWait()}</span>
                      </div>
                    </Show>
                  </div>

                  {/* Rating section */}
                  <Show when={data().status === 'COMPLETED'}>
                    <div class="rounded-[1.5rem] border border-yellow-200/80 bg-yellow-50/75 p-4 text-center dark:border-yellow-500/20 dark:bg-yellow-500/10">
                      <p class="mb-3 text-sm text-yellow-900 dark:text-yellow-100">
                        Bantu kami menilai kualitas pelayanan petugas PST.
                      </p>
                      <Show
                        when={data().adminId}
                        fallback={<p class="text-xs text-muted-foreground">Penilaian tersedia setelah data petugas pelayanan tersimpan pada antrean ini.</p>}
                      >
                        <a href={ratingUrl()} class="inline-flex w-64 items-center justify-center rounded-md bg-yellow-500 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-600 md:w-80">
                          Beri Penilaian Petugas
                        </a>
                      </Show>
                    </div>
                  </Show>

                  {/* SKD Survey section */}
                  <div class="rounded-[1.5rem] border border-orange-200/80 bg-[linear-gradient(135deg,rgba(255,247,237,0.92),rgba(255,237,213,0.72))] p-3 text-center shadow-inner shadow-white/70 dark:border-orange-500/20 dark:bg-[linear-gradient(135deg,rgba(154,82,31,0.16),rgba(67,42,25,0.36))] dark:shadow-none sm:p-4 md:p-6">
                    <p class="mb-4 text-sm leading-6 text-orange-900 dark:text-orange-100">
                      Mohon isi Survei Kebutuhan Data (SKD) {skdYear()} untuk membantu kami meningkatkan pelayanan.
                    </p>
                    <div class="flex flex-col items-stretch gap-2 sm:items-center">
                      <a
                        href={skdUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => void recordSkdLinkClick(data().id)}
                        class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[0.95rem] bg-gradient-to-r from-[#D86F28] via-[#C85F23] to-[#9F4218] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_34px_-22px_rgba(120,53,15,0.95)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_-24px_rgba(120,53,15,1)] focus:outline-none focus:ring-2 focus:ring-orange-500/35 focus:ring-offset-2 dark:from-[#F6A15C] dark:via-[#D86F28] dark:to-[#9F4218] sm:w-72 md:w-80"
                      >
                        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Isi SKD {skdYear()}
                      </a>
                      <Show
                        when={!data().filledSKD}
                        fallback={
                          <div class="inline-flex w-64 items-center justify-center rounded-md border border-green-200 bg-green-100 px-4 py-2 text-sm font-medium text-green-800 dark:border-green-700 dark:bg-green-900/30 dark:text-green-300 md:w-80">
                            Terima kasih telah mengisi survei SKD.
                          </div>
                        }
                      >
                        <Button
                          type="button"
                          variant="outline"
                          class="min-h-11 w-full rounded-[0.95rem] border-orange-200/80 bg-white/62 text-orange-900 hover:bg-orange-50 dark:border-orange-500/25 dark:bg-white/[0.055] dark:text-orange-100 dark:hover:bg-orange-500/10 sm:w-72 md:w-80"
                          onClick={() => void markSkdFilled()}
                          disabled={markingSkd()}
                        >
                          <Show when={markingSkd()} fallback="Sudah Mengisi SKD">
                            Menyimpan...
                          </Show>
                        </Button>
                      </Show>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </Show>
        </div>
      </div>
    </>
  );
}
