import { Title } from '@solidjs/meta';
import { createSignal, createEffect, onCleanup, Show } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import { trackQueue } from '~/server/api/visitor';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';

interface TrackingData {
  id: string;
  queueNumber: number;
  status: 'WAITING' | 'SERVING' | 'COMPLETED' | 'CANCELED';
  queueType: 'ONLINE' | 'OFFLINE';
  serviceName: string;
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
  SERVING: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  COMPLETED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  CANCELED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export default function TrackQueuePage() {
  const [searchParams] = useSearchParams();
  const { theme, toggleTheme } = useTheme();

  const [trackingId, setTrackingId] = createSignal(searchParams.id ?? '');
  const [trackingData, setTrackingData] = createSignal<TrackingData | null>(null);
  const [isLoading, setIsLoading] = createSignal(false);
  const [error, setError] = createSignal('');
  const [notFound, setNotFound] = createSignal(false);
  const [autoRefresh, setAutoRefresh] = createSignal(false);

  let refreshInterval: ReturnType<typeof setInterval> | undefined;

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
            createdAt: new Date(response.data.createdAt),
            startTime: response.data.startTime ? new Date(response.data.startTime) : null,
            endTime: response.data.endTime ? new Date(response.data.endTime) : null,
            filledSKD: response.data.filledSKD,
          });
          setAutoRefresh(true);
        } else {
          setTrackingData(null);
          setNotFound(true);
          setAutoRefresh(false);
        }
      } else {
        setError(response.error ?? 'Gagal melacak antrean');
        setAutoRefresh(false);
      }
    } catch {
      setError('Terjadi kesalahan jaringan');
      setAutoRefresh(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-refresh when tracking is active
  createEffect(() => {
    if (autoRefresh()) {
      refreshInterval = setInterval(() => {
        fetchTracking();
      }, 10000);
    } else {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = undefined;
      }
    }
  });

  onCleanup(() => {
    if (refreshInterval) {
      clearInterval(refreshInterval);
    }
  });

  // Auto-fetch if ID is in URL params
  createEffect(() => {
    const id = searchParams.id;
    if (id && typeof id === 'string' && id.trim().length > 0) {
      setTrackingId(id);
      fetchTracking(id);
    }
  });

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    fetchTracking();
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

  const SKD_SURVEY_URL = 'https://skd.bps.go.id';

  return (
    <>
      <Title>Lacak Antrean - PST BPS Buton Selatan</Title>
      <div class="relative flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8 dark:bg-gray-900">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 rounded-md p-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700"
          aria-label="Toggle theme"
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

        <div class="w-full max-w-md space-y-6">
          {/* Search form */}
          <Card>
            <CardHeader class="text-center">
              <CardTitle class="text-xl">Lacak Antrean</CardTitle>
              <CardDescription>PST - BPS Kabupaten Buton Selatan</CardDescription>
            </CardHeader>
            <CardContent>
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
                <p class="text-gray-600 dark:text-gray-400">
                  Antrean tidak ditemukan. Pastikan tracking ID sudah benar.
                </p>
              </CardContent>
            </Card>
          </Show>

          {/* Tracking result */}
          <Show when={trackingData()}>
            {(data) => (
              <Card>
                <CardContent class="space-y-4 p-6">
                  {/* Queue number */}
                  <div class="text-center">
                    <p class="text-sm text-gray-500 dark:text-gray-400">Nomor Antrean</p>
                    <p class="text-5xl font-black text-blue-700 dark:text-blue-300">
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
                  <div class="space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                    <div class="flex justify-between">
                      <span class="text-sm text-gray-500 dark:text-gray-400">Layanan</span>
                      <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{data().serviceName}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-sm text-gray-500 dark:text-gray-400">Tipe</span>
                      <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{data().queueType}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-sm text-gray-500 dark:text-gray-400">Waktu Daftar</span>
                      <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{formatTime(data().createdAt)}</span>
                    </div>
                    <Show when={data().startTime}>
                      {(startTime) => (
                        <div class="flex justify-between">
                          <span class="text-sm text-gray-500 dark:text-gray-400">Mulai Dilayani</span>
                          <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{formatTime(startTime())}</span>
                        </div>
                      )}
                    </Show>
                    <Show when={data().endTime}>
                      {(endTime) => (
                        <div class="flex justify-between">
                          <span class="text-sm text-gray-500 dark:text-gray-400">Selesai</span>
                          <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{formatTime(endTime())}</span>
                        </div>
                      )}
                    </Show>
                    <Show when={data().status === 'WAITING'}>
                      <div class="flex justify-between">
                        <span class="text-sm text-gray-500 dark:text-gray-400">Estimasi Tunggu</span>
                        <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{getEstimatedWait()}</span>
                      </div>
                    </Show>
                  </div>

                  {/* Auto-refresh indicator */}
                  <Show when={autoRefresh() && (data().status === 'WAITING' || data().status === 'SERVING')}>
                    <p class="text-center text-xs text-gray-400 dark:text-gray-500">
                      Auto-refresh setiap 10 detik
                    </p>
                  </Show>

                  {/* SKD Survey button when completed */}
                  <Show when={data().status === 'COMPLETED' && !data().filledSKD}>
                    <div class="rounded-lg border border-blue-200 bg-blue-50 p-4 text-center dark:border-blue-800 dark:bg-blue-900/20">
                      <p class="mb-2 text-sm text-blue-700 dark:text-blue-300">
                        Mohon isi Survei Kepuasan Diri (SKD) untuk membantu kami meningkatkan pelayanan.
                      </p>
                      <a
                        href={SKD_SURVEY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                      >
                        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Isi Survei SKD
                      </a>
                    </div>
                  </Show>

                  <Show when={data().status === 'COMPLETED' && data().filledSKD}>
                    <div class="rounded-lg border border-green-200 bg-green-50 p-4 text-center dark:border-green-800 dark:bg-green-900/20">
                      <p class="text-sm text-green-700 dark:text-green-300">
                        Terima kasih telah mengisi survei SKD.
                      </p>
                    </div>
                  </Show>
                </CardContent>
              </Card>
            )}
          </Show>
        </div>
      </div>
    </>
  );
}
