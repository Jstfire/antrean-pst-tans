import { Title, Meta } from '@solidjs/meta';
import { createSignal, onMount, Show, For, createEffect } from 'solid-js';
import { ArrowRight, Calendar, ChevronDown, LayoutGrid, RefreshCw, UserCog } from 'lucide-solid';
import { getQueueDisplayAdmins, getQueues, type QueueDisplayAdmin, type QueueItem } from '~/server/api/queue';
import { getDisplayVideos } from '~/server/api/display-videos';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { useTheme } from '~/components/theme-provider';
import { getJakartaDayBounds } from '~/lib/jakarta-date';
import { ORG_NAME } from '~/lib/constants';

function todayBounds() {
  return getJakartaDayBounds();
}

function formatQueueTime(isoDateString: string): string {
  const date = new Date(isoDateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${day}${month}`;
}

function queueTypeBadge(queueType: string) {
  const online = queueType === 'ONLINE';
  return (
    <Badge
      variant="outline"
      class={`px-3 py-1 text-lg ${online ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300' : 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950/30 dark:text-green-300'}`}
    >
      {online ? 'Online' : 'Offline'}
    </Badge>
  );
}

export default function QueueDisplay() {
  const { theme, toggleTheme } = useTheme();
  const [servingQueues, setServingQueues] = createSignal<QueueItem[]>([]);
  const [nextQueue, setNextQueue] = createSignal<QueueItem | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [lastUpdatedAt, setLastUpdatedAt] = createSignal<Date | null>(null);
  const [dateFilter, setDateFilter] = createSignal<'today' | 'all'>('today');
  const [selectedAdmin, setSelectedAdmin] = createSignal('all');
  const [admins, setAdmins] = createSignal<QueueDisplayAdmin[]>([]);
  const [adminMenuOpen, setAdminMenuOpen] = createSignal(false);
  
  // Video playlist state
  const [videos, setVideos] = createSignal<Array<{ id: string; title: string; videoUrl: string; videoType: 'youtube' | 'google_drive' }>>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = createSignal(0);
  const [videoError, setVideoError] = createSignal(false);

  const selectedAdminLabel = () => {
    const adminId = selectedAdmin();
    if (adminId === 'all') return 'Semua Petugas';
    return admins().find((admin) => admin.id === adminId)?.name ?? 'Petugas';
  };

  const fetchQueueData = async (filters?: { date?: 'today' | 'all'; adminId?: string }) => {
    setLoading(true);
    try {
      const activeDateFilter = filters?.date ?? dateFilter();
      const activeAdminId = filters?.adminId ?? selectedAdmin();
      const dateParams = activeDateFilter === 'today' ? todayBounds() : {};
      const adminParams = activeAdminId !== 'all' ? { adminId: activeAdminId } : {};
      const [serving, waiting] = await Promise.all([
        getQueues({ status: 'SERVING', ...dateParams, ...adminParams }),
        getQueues({ status: 'WAITING', ...dateParams }),
      ]);
      setServingQueues(serving);
      setNextQueue(waiting[0] ?? null);
      setLastUpdatedAt(new Date());
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    void fetchQueueData();
    void getQueueDisplayAdmins().then(setAdmins).catch(() => setAdmins([]));
    
    // Fetch active videos for playlist
    void getDisplayVideos().then((result) => {
      if (result.success && result.data.length > 0) {
        setVideos(result.data);
      }
    }).catch(() => setVideos([]));
    
    const handleQueueChanged = () => void fetchQueueData();
    window.addEventListener('antrean:queue-changed', handleQueueChanged);
    return () => window.removeEventListener('antrean:queue-changed', handleQueueChanged);
  });

  const handleDateFilterChange = (value: 'today' | 'all') => {
    setDateFilter(value);
    void fetchQueueData({ date: value });
  };

  const handleAdminChange = (value: string) => {
    setSelectedAdmin(value);
    setAdminMenuOpen(false);
    void fetchQueueData({ adminId: value });
  };

  const formattedUpdatedAt = () => lastUpdatedAt()
    ? new Intl.DateTimeFormat('id-ID', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).format(lastUpdatedAt() as Date)
    : 'Belum ada data';

  const getEmbedUrl = (videoUrl: string, videoType: 'youtube' | 'google_drive') => {
    if (videoType === 'youtube') {
      const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
      const match = videoUrl.match(youtubeRegex);
      return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&loop=1&playlist=${match[1]}` : videoUrl;
    } else {
      const driveRegex = /\/file\/d\/([^\/]+)/;
      const match = videoUrl.match(driveRegex);
      return match ? `https://drive.google.com/file/d/${match[1]}/preview` : videoUrl;
    }
  };

  const currentVideo = () => {
    const videoList = videos();
    if (videoList.length === 0) return null;
    return videoList[currentVideoIndex()];
  };

  createEffect(() => {
    const videoList = videos();
    if (videoList.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentVideoIndex((prev) => (prev + 1) % videoList.length);
      setVideoError(false);
    }, 45000);

    return () => window.clearInterval(interval);
  });

  return (
    <>
      <Title>Informasi Antrean - {ORG_NAME}</Title>
      <Meta name="description" content={`Pantau nomor antrean layanan PST ${ORG_NAME} secara real-time. Lihat antrean aktif, petugas yang bertugas, dan video informasi.`} />
      <Meta property="og:title" content={`Informasi Antrean - ${ORG_NAME}`} />
      <Meta property="og:description" content={`Pantau nomor antrean layanan PST ${ORG_NAME} secara real-time.`} />
      <Meta property="og:type" content="website" />
      <Meta property="og:url" content="https://antrean.buseldata.com/queue-display" />
      <Meta name="twitter:card" content="summary" />
      <Meta name="twitter:title" content={`Informasi Antrean - ${ORG_NAME}`} />
      <Meta name="twitter:description" content={`Pantau nomor antrean layanan PST ${ORG_NAME} secara real-time.`} />
      <div class="flex min-h-screen flex-col overflow-x-hidden bg-background p-4 md:p-8">
        <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div class="ml-0 flex items-center gap-4 md:ml-5">
            <LayoutGrid class="size-8 text-primary opacity-90" />
            <div>
              <h1 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] md:text-[2rem]">Informasi Antrean</h1>
              <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">Tampilan nomor antrean yang sedang dilayani</p>
            </div>
          </div>

          <div class="flex max-w-full flex-col items-end gap-4 md:flex-row md:items-center">
            <div class="flex flex-wrap justify-end gap-4">
              <div class="flex overflow-hidden rounded-md border border-input bg-background">
                <button
                  type="button"
                  onClick={() => handleDateFilterChange('today')}
                  class={`inline-flex h-10 items-center gap-2 px-3 text-sm ${dateFilter() === 'today' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                >
                  <Calendar class="h-4 w-4" />
                  Antrean Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => handleDateFilterChange('all')}
                  class={`inline-flex h-10 items-center px-3 text-sm ${dateFilter() === 'all' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                >
                  Semua Antrean
                </button>
              </div>

              <div class="relative">
                <button
                  type="button"
                  onClick={() => setAdminMenuOpen(!adminMenuOpen())}
                  class="inline-flex h-10 w-[220px] items-center justify-between rounded-md border border-input bg-background px-3 text-sm text-foreground hover:bg-muted"
                  aria-haspopup="menu"
                  aria-expanded={adminMenuOpen()}
                >
                  <span class="truncate">{selectedAdminLabel()}</span>
                  <ChevronDown class={`ml-2 h-4 w-4 shrink-0 transition-transform ${adminMenuOpen() ? 'rotate-180' : ''}`} />
                </button>
                <Show when={adminMenuOpen()}>
                  <div role="menu" class="absolute right-0 z-20 mt-2 w-[220px] overflow-hidden rounded-md border border-input bg-card text-card-foreground shadow-lg">
                    <button
                      type="button"
                      role="menuitem"
                      class={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${selectedAdmin() === 'all' ? 'bg-muted font-medium text-primary' : 'text-foreground'}`}
                      onClick={() => handleAdminChange('all')}
                    >
                      Semua Petugas
                    </button>
                    <For each={admins()}>
                      {(admin) => (
                        <button
                          type="button"
                          role="menuitem"
                          class={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${selectedAdmin() === admin.id ? 'bg-muted font-medium text-primary' : 'text-foreground'}`}
                          onClick={() => handleAdminChange(admin.id)}
                        >
                          <span class="block truncate">{admin.name}</span>
                        </button>
                      )}
                    </For>
                    <Show when={admins().length === 0}>
                      <div class="px-3 py-2 text-sm text-muted-foreground">Belum ada data petugas</div>
                    </Show>
                  </div>
                </Show>
              </div>
            </div>

            <div class="flex gap-4">
              <Button variant="outline" onClick={() => fetchQueueData()} disabled={loading()}>
                <RefreshCw class={`mr-2 h-4 w-4 ${loading() ? 'animate-spin' : ''}`} />
                <span class="hidden md:inline">Perbarui</span>
              </Button>
              <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Ganti tema">
                <Show
                  when={theme() === 'dark'}
                  fallback={
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  }
                >
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </Show>
              </Button>
            </div>
          </div>
        </div>

        <Show when={videos().length > 0}>
          <Card class="mb-6 overflow-hidden border-2 border-input/70">
            <CardHeader class="bg-muted/50 pb-3">
              <CardTitle class="text-lg font-semibold">Video Informasi</CardTitle>
              <CardDescription class="text-xs">
                {currentVideo()?.title || 'Memuat video...'}
              </CardDescription>
            </CardHeader>
            <CardContent class="p-0">
              <Show
                when={!videoError() ? currentVideo() : null}
                fallback={
                  <div class="flex h-[400px] items-center justify-center bg-muted/30 text-muted-foreground">
                    <p class="text-sm">Video tidak dapat dimuat</p>
                  </div>
                }
              >
                {(video) => (
                  <div class="relative aspect-video w-full">
                    <iframe
                      src={getEmbedUrl(video().videoUrl, video().videoType)}
                      class="h-full w-full"
                      allow="autoplay; encrypted-media"
                      allowfullscreen
                      sandbox="allow-scripts allow-same-origin allow-presentation"
                      onError={() => setVideoError(true)}
                      title={video().title}
                    />
                  </div>
                )}
              </Show>
              <Show when={videos().length > 1}>
                <div class="flex items-center justify-center gap-2 bg-muted/30 px-4 py-2">
                  <For each={videos()}>
                    {(_, index) => (
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentVideoIndex(index());
                          setVideoError(false);
                        }}
                        class={`h-2 w-2 rounded-full transition-all ${
                          currentVideoIndex() === index()
                            ? 'w-6 bg-primary'
                            : 'bg-muted-foreground/40 hover:bg-muted-foreground/60'
                        }`}
                        aria-label={`Video ${index() + 1}`}
                      />
                    )}
                  </For>
                </div>
              </Show>
            </CardContent>
          </Card>
        </Show>

        <div class="grid flex-grow gap-6 md:grid-cols-2">
          <Card class="flex h-full flex-col border-2 border-input/70">
            <CardHeader class="bg-muted/50 pb-4">
              <CardTitle class="text-xl font-semibold">Antrean Berikutnya</CardTitle>
              <CardDescription class="text-[0.8125rem]">Antrean yang akan dilayani selanjutnya</CardDescription>
            </CardHeader>
            <CardContent class="flex flex-grow items-center justify-center p-6" aria-live="polite" aria-atomic="true">
              <Show
                when={nextQueue()}
                fallback={
                  <div class="py-12 text-center text-muted-foreground">
                    <ArrowRight class="mx-auto mb-3 h-20 w-20 opacity-40" />
                    <p class="text-base">Tidak ada antrean berikutnya</p>
                  </div>
                }
              >
                {(queue) => (
                  <div class="flex h-full w-full flex-col justify-center rounded-lg border px-10 py-6">
                    <div class="flex items-start justify-between gap-6">
                      <div>
                        <p class="text-lg text-muted-foreground">Nomor Antrean</p>
                        <p class="text-6xl font-bold md:text-8xl">
                          {queue().queueNumber}-{formatQueueTime(queue().createdAt)}
                        </p>
                        <div class="mt-4">{queueTypeBadge(queue().queueType)}</div>
                      </div>
                      <div class="text-right">
                        <p class="text-2xl text-muted-foreground">Layanan</p>
                        <p class="mt-2 text-3xl font-medium">{queue().serviceName}</p>
                      </div>
                    </div>
                  </div>
                )}
              </Show>
            </CardContent>
          </Card>

          <Card class="flex h-full flex-col border-[3px] border-primary/80">
            <CardHeader class="bg-primary/5 pb-4 text-primary">
              <CardTitle class="text-xl font-semibold">Sedang Dilayani</CardTitle>
              <CardDescription class="text-[0.8125rem]">Antrean yang saat ini sedang dilayani oleh petugas</CardDescription>
            </CardHeader>
            <CardContent class="flex-grow py-6" aria-live="polite" aria-atomic="true">
              <Show
                when={servingQueues().length > 0}
                fallback={
                  <div class="flex h-full flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <UserCog class="mb-3 h-20 w-20 opacity-40" />
                    <p class="text-base">Tidak ada antrean yang sedang dilayani</p>
                  </div>
                }
              >
                <div class="flex h-full flex-col justify-center space-y-6">
                  <For each={servingQueues()}>
                    {(queue) => (
                      <div class="flex h-full w-full flex-col justify-center rounded-lg border-2 bg-sidebar px-10 py-6">
                        <div class="flex items-start justify-between gap-6">
                          <div>
                            <p class="text-lg text-muted-foreground">Nomor Antrean</p>
                            <p class="text-6xl font-bold md:text-8xl">
                              {queue.queueNumber}-{formatQueueTime(queue.createdAt)}
                            </p>
                            <div class="mt-4">{queueTypeBadge(queue.queueType)}</div>
                          </div>
                          <div class="text-right">
                            <p class="text-2xl text-muted-foreground">Layanan</p>
                            <p class="mt-2 text-3xl font-medium">{queue.serviceName}</p>
                            <p class="mt-4 text-2xl text-muted-foreground">
                              Petugas:{' '}
                              <span class="font-bold text-accent-foreground">{queue.adminName || '-'}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </CardContent>
          </Card>
        </div>

        <footer class="mt-6 text-center text-[0.8125rem] leading-relaxed text-muted-foreground">
          Data terakhir diperbarui: {formattedUpdatedAt()}
        </footer>
      </div>
    </>
  );
}
