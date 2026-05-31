import { Title, Meta } from '@solidjs/meta';
import { createSignal, onMount, onCleanup, Show, For, createEffect } from 'solid-js';
import { ArrowRight, Calendar, ChevronDown, LayoutGrid, Radio, RefreshCw, UserCog } from 'lucide-solid';
import { getQueueDisplayAdmins, getQueues, getQueueYears, type QueueDisplayAdmin, type QueueItem } from '~/server/api/queue';
import { getDisplayVideos } from '~/server/api/display-videos';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { useTheme } from '~/components/theme-provider';
import { DATE_RANGE_OPTIONS, isDateRangeKey, resolvePeriodBounds, periodLabel, yearOptionsFromYears, type PeriodKey } from '~/lib/period-filter';
import { ORG_NAME } from '~/lib/constants';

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
  const [dateFilter, setDateFilter] = createSignal<PeriodKey>('today');
  const [selectedAdmin, setSelectedAdmin] = createSignal('all');
  const [admins, setAdmins] = createSignal<QueueDisplayAdmin[]>([]);
  const [adminMenuOpen, setAdminMenuOpen] = createSignal(false);
  const [dateMenuOpen, setDateMenuOpen] = createSignal(false);
  const [yearMenuOpen, setYearMenuOpen] = createSignal(false);
  const [queueYearOptions, setQueueYearOptions] = createSignal(yearOptionsFromYears([]));
  
  // Video playlist state
  const [videos, setVideos] = createSignal<Array<{ id: string; title: string; videoUrl: string; videoType: 'youtube' | 'google_drive' }>>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = createSignal(0);
  const [videoError, setVideoError] = createSignal(false);
  const [playlistUpdatedAt, setPlaylistUpdatedAt] = createSignal<Date | null>(null);
  const [videoFrameKey, setVideoFrameKey] = createSignal(0);

  const selectedAdminLabel = () => {
    const adminId = selectedAdmin();
    if (adminId === 'all') return 'Semua Petugas';
    return admins().find((admin) => admin.id === adminId)?.name ?? 'Petugas';
  };

  const fetchQueueData = async (filters?: { date?: PeriodKey; adminId?: string }) => {
    setLoading(true);
    try {
      const activeDateFilter = filters?.date ?? dateFilter();
      const activeAdminId = filters?.adminId ?? selectedAdmin();
      const dateParams = resolvePeriodBounds(activeDateFilter);
      const adminParams = activeAdminId !== 'all' ? { adminId: activeAdminId } : {};
      const [serving, waiting] = await Promise.all([
        getQueues({ status: 'SERVING', ...dateParams, ...adminParams }),
        getQueues({ status: 'WAITING', ...dateParams }),
      ]);
      const nextWaiting = [...waiting].sort((a, b) => {
        const createdDiff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (createdDiff !== 0) return createdDiff;
        return a.queueNumber - b.queueNumber;
      });
      setServingQueues(serving);
      setNextQueue(nextWaiting[0] ?? null);
      setLastUpdatedAt(new Date());
    } finally {
      setLoading(false);
    }
  };

  const refreshVideos = async () => {
    const result = await getDisplayVideos();
    if (!result.success) return;

    const nextVideos = result.data;
    const current = currentVideo();
    const nextIds = nextVideos.map((video) => video.id).join('|');
    const currentIds = videos().map((video) => video.id).join('|');

    if (nextIds === currentIds) return;

    setVideos(nextVideos);
    setPlaylistUpdatedAt(new Date());
    setVideoError(false);

    if (nextVideos.length === 0) {
      setCurrentVideoIndex(0);
      return;
    }

    const sameVideoIndex = current ? nextVideos.findIndex((video) => video.id === current.id) : -1;
    setCurrentVideoIndex(sameVideoIndex >= 0 ? sameVideoIndex : 0);
  };

  onMount(() => {
    void fetchQueueData();
    void getQueueDisplayAdmins().then(setAdmins).catch(() => setAdmins([]));
    void getQueueYears().then((years) => setQueueYearOptions(yearOptionsFromYears(years))).catch(() => setQueueYearOptions([]));
    void refreshVideos().catch(() => setVideos([]));
    
    const handleQueueChanged = () => void fetchQueueData();
    window.addEventListener('antrean:queue-changed', handleQueueChanged);

    const queueInterval = window.setInterval(() => void fetchQueueData(), 10000);
    const videoInterval = window.setInterval(() => void refreshVideos().catch(() => undefined), 10000);

    return () => {
      window.removeEventListener('antrean:queue-changed', handleQueueChanged);
      window.clearInterval(queueInterval);
      window.clearInterval(videoInterval);
    };
  });

  const handleDateFilterChange = (value: PeriodKey) => {
    setDateFilter(value);
    void fetchQueueData({ date: value });
  };

  const activeDateRangeLabel = () => isDateRangeKey(dateFilter()) ? periodLabel(dateFilter()) : 'Rentang Waktu';
  const activeYearLabel = () => dateFilter().startsWith('year-') ? periodLabel(dateFilter()) : 'Pilih Tahun';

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
      return match
        ? `https://www.youtube-nocookie.com/embed/${match[1]}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&controls=0&fs=0&iv_load_policy=3&origin=${encodeURIComponent(typeof window !== 'undefined' ? window.location.origin : 'https://antrean.buseldata.com')}`
        : videoUrl;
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

  const advanceVideo = () => {
    const videoList = videos();
    if (videoList.length <= 1) return;
    setCurrentVideoIndex((prev) => (prev + 1) % videoList.length);
    setVideoError(false);
    setVideoFrameKey((prev) => prev + 1);
  };

  createEffect(() => {
    const activeVideo = currentVideo();
    const key = videoFrameKey();
    if (!activeVideo || activeVideo.videoType !== 'youtube') return;

    const handleMessage = (event: MessageEvent) => {
      if (!String(event.origin).includes('youtube')) return;
      const raw = typeof event.data === 'string' ? event.data : JSON.stringify(event.data);
      if (!raw.includes('"event":"onStateChange"') || !raw.includes('"info":0')) return;
      advanceVideo();
    };

    window.addEventListener('message', handleMessage);
    window.setTimeout(() => {
      const frame = document.querySelector<HTMLIFrameElement>(`iframe[data-video-key="${key}"]`);
      const target = frame?.contentWindow;
      if (!target) return;
      target.postMessage(JSON.stringify({ event: 'listening', id: key }), '*');
      target.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
      target.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
    }, 900);

    onCleanup(() => window.removeEventListener('message', handleMessage));
  });

  createEffect(() => {
    const maxIndex = Math.max(videos().length - 1, 0);
    if (currentVideoIndex() > maxIndex) setCurrentVideoIndex(0);
  });

  return (
    <>
      <Title>Informasi Antrean - {ORG_NAME}</Title>
      <Meta name="description" content={`Pantau nomor antrean layanan PST ${ORG_NAME} secara real-time. Lihat antrean aktif, petugas yang bertugas, dan video informasi.`} />
      <Meta property="og:title" content={`Informasi Antrean - ${ORG_NAME}`} />
      <Meta property="og:description" content={`Pantau nomor antrean layanan PST ${ORG_NAME} secara real-time.`} />
      <Meta property="og:type" content="website" />
      <Meta property="og:url" content="https://antrean.buseldata.com/tampilan-antrean" />
      <Meta name="twitter:card" content="summary" />
      <Meta name="twitter:title" content={`Informasi Antrean - ${ORG_NAME}`} />
      <Meta name="twitter:description" content={`Pantau nomor antrean layanan PST ${ORG_NAME} secara real-time.`} />
      <div class="relative flex min-h-screen flex-col overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(247,144,57,0.22),transparent_34rem),linear-gradient(135deg,#FFF9F4_0%,#FFF0E3_48%,#FFE1C8_100%)] p-3 text-[#2D241E] dark:bg-[radial-gradient(circle_at_top_left,rgba(247,144,57,0.16),transparent_34rem),linear-gradient(135deg,#110C09_0%,#1A120E_52%,#2B1A10_100%)] dark:text-[#FFF7F0] sm:p-4 md:p-5">
        <div class="pointer-events-none absolute right-0 top-16 h-32 w-32 rounded-full bg-[#F79039]/20 blur-3xl sm:-right-24 sm:h-72 sm:w-72" />
        <div class="pointer-events-none absolute -bottom-28 left-8 h-80 w-80 rounded-full bg-[#9A0501]/10 blur-3xl" />
        <div class="relative z-[120] mb-3 overflow-visible rounded-[1.15rem] border border-white/70 bg-white/68 px-3 py-2 shadow-[0_16px_52px_-44px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05] sm:px-4">
          <div class="flex flex-col items-stretch justify-between gap-3 md:flex-row md:items-center">
            <div class="flex min-w-0 items-center gap-3">
              <div class="relative flex h-9 w-9 items-center justify-center rounded-[0.8rem] bg-gradient-to-br from-[#F79039] via-[#C96B2C] to-[#9A0501] text-white shadow-[0_14px_28px_-20px_rgba(154,5,1,0.9)]">
                <LayoutGrid class="size-5" />
                <span class="absolute -right-0.5 -top-0.5 flex h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#1A120E]" />
              </div>
              <div class="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <h1 class="text-[1.15rem] font-black leading-none tracking-[-0.045em] text-[#2C1B12] dark:text-[#FFF5EC] sm:whitespace-nowrap md:text-[1.55rem]">Informasi Antrean</h1>
                <span class="hidden rounded-full border border-[#F0C6A4] bg-[#FFF4EA] px-2.5 py-0.5 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#9A4E1E] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F5C6A2] sm:inline-flex">
                  Live board
                </span>
                <p class="hidden max-w-md truncate text-xs leading-relaxed text-[#735744] dark:text-[#DABAA2] xl:block">Nomor antrean, petugas aktif, dan media informasi PST.</p>
              </div>
            </div>

            <div class="flex max-w-full flex-col items-stretch gap-2 md:flex-row md:items-center">
            <div class="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:w-auto lg:flex-wrap lg:justify-end">
              <div class="relative">
                <button
                  type="button"
                  onClick={() => setDateMenuOpen(!dateMenuOpen())}
                  class="inline-flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm text-foreground hover:bg-muted sm:w-[180px]"
                  aria-haspopup="menu"
                  aria-expanded={dateMenuOpen()}
                >
                  <span class="inline-flex items-center gap-2 truncate"><Calendar class="h-4 w-4" /> {activeDateRangeLabel()}</span>
                  <ChevronDown class={`ml-2 h-4 w-4 shrink-0 transition-transform ${dateMenuOpen() ? 'rotate-180' : ''}`} />
                </button>
                <Show when={dateMenuOpen()}>
                  <div role="menu" class="absolute right-0 z-[140] mt-2 max-h-[min(22rem,calc(100vh-8.5rem))] w-[180px] overflow-y-auto rounded-xl border border-[#EBC7A8] bg-white text-[#2C1B12] shadow-[0_24px_70px_-32px_rgba(92,44,12,0.75)] ring-1 ring-white/70 dark:border-white/12 dark:bg-[#24160F] dark:text-[#FFF1E6] dark:ring-white/10">
                    <For each={DATE_RANGE_OPTIONS}>
                      {(option) => (
                        <button
                          type="button"
                          role="menuitem"
                          class={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${dateFilter() === option.value ? 'bg-muted font-medium text-primary' : 'text-foreground'}`}
                          onClick={() => { setDateMenuOpen(false); handleDateFilterChange(option.value as PeriodKey); }}
                        >
                          {option.label}
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              <div class="relative">
                <button
                  type="button"
                  onClick={() => setYearMenuOpen(!yearMenuOpen())}
                  class="inline-flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm text-foreground hover:bg-muted sm:w-[160px]"
                  aria-haspopup="menu"
                  aria-expanded={yearMenuOpen()}
                >
                  <span class="truncate">{activeYearLabel()}</span>
                  <ChevronDown class={`ml-2 h-4 w-4 shrink-0 transition-transform ${yearMenuOpen() ? 'rotate-180' : ''}`} />
                </button>
                <Show when={yearMenuOpen()}>
                  <div role="menu" class="absolute right-0 z-[140] mt-2 max-h-[min(22rem,calc(100vh-8.5rem))] w-[160px] overflow-y-auto rounded-xl border border-[#EBC7A8] bg-white text-[#2C1B12] shadow-[0_24px_70px_-32px_rgba(92,44,12,0.75)] ring-1 ring-white/70 dark:border-white/12 dark:bg-[#24160F] dark:text-[#FFF1E6] dark:ring-white/10">
                    <For each={queueYearOptions()}>
                      {(option) => (
                        <button
                          type="button"
                          role="menuitem"
                          class={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${dateFilter() === option.value ? 'bg-muted font-medium text-primary' : 'text-foreground'}`}
                          onClick={() => { setYearMenuOpen(false); handleDateFilterChange(option.value as PeriodKey); }}
                        >
                          {option.label}
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              <div class="relative">
                <button
                  type="button"
                  onClick={() => setAdminMenuOpen(!adminMenuOpen())}
                  class="inline-flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm text-foreground hover:bg-muted sm:w-[220px]"
                  aria-haspopup="menu"
                  aria-expanded={adminMenuOpen()}
                >
                  <span class="truncate">{selectedAdminLabel()}</span>
                  <ChevronDown class={`ml-2 h-4 w-4 shrink-0 transition-transform ${adminMenuOpen() ? 'rotate-180' : ''}`} />
                </button>
                <Show when={adminMenuOpen()}>
                  <div role="menu" class="absolute right-0 z-[140] mt-2 max-h-[min(22rem,calc(100vh-8.5rem))] w-[220px] overflow-y-auto rounded-xl border border-[#EBC7A8] bg-white text-[#2C1B12] shadow-[0_24px_70px_-32px_rgba(92,44,12,0.75)] ring-1 ring-white/70 dark:border-white/12 dark:bg-[#24160F] dark:text-[#FFF1E6] dark:ring-white/10">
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

            <div class="grid grid-cols-[1fr_auto] gap-2 lg:flex lg:gap-4">
              <Button variant="outline" class="w-full lg:w-auto" onClick={() => fetchQueueData()} disabled={loading()}>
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
        </div>

        <div class="relative z-10 grid items-stretch gap-3 xl:grid-cols-[3fr_2fr]">
          <Card class="relative flex h-[clamp(18rem,58vw,34rem)] flex-col overflow-hidden border-[#EBC7A8]/80 bg-white/72 shadow-[0_20px_64px_-50px_rgba(92,44,12,0.75)] backdrop-blur-xl dark:border-white/10 dark:bg-black xl:h-[clamp(40rem,82vh,58rem)]">
          <CardHeader class="shrink-0 border-b border-[#F0D5BE]/80 bg-gradient-to-r from-white/72 to-[#FFF0E3]/76 py-2 text-[#3B2417] dark:border-white/10 dark:from-[#21130C] dark:via-[#3A2114] dark:to-[#5B2916] dark:text-white">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle class="text-base font-black tracking-[-0.03em] text-[#3B2417] dark:text-white">Video Informasi</CardTitle>
                <CardDescription class="line-clamp-1 text-xs text-[#735744] dark:text-white/78">
                  {currentVideo()?.title || 'Belum ada video aktif pada playlist display'}
                </CardDescription>
              </div>
              <div class="flex flex-wrap items-center justify-end gap-2">
                <Show when={playlistUpdatedAt()}>
                  <span class="rounded-full border border-emerald-300/60 bg-emerald-50/80 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-emerald-700 shadow-sm dark:border-emerald-300/65 dark:bg-emerald-800/30 dark:text-emerald-200">
                    Auto update
                  </span>
                </Show>
                <span class="rounded-full border border-[#EBC7A8] bg-white/70 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#9A4E1E] shadow-sm dark:border-[#FFD9BC]/70 dark:bg-[#3A2114]/60 dark:text-[#FFD9BC]">
                  Media PST
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent class="min-h-0 flex-1 p-0">
            <Show
              when={!videoError() ? currentVideo() : null}
              fallback={
                <div class="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(247,144,57,0.18),transparent_18rem)] px-4 py-5 text-center text-[#735744] dark:text-white">
                  <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-[1.1rem] border border-[#EBC7A8] bg-white/72 text-[#B85D22] shadow-inner dark:border-white/10 dark:bg-white/[0.05] dark:text-[#F6C39C]">
                    <Radio class="h-6 w-6" />
                  </div>
                  <p class="text-base font-black tracking-[-0.03em] text-[#3B2417] dark:text-[#FFF1E6]">
                    {videoError() ? 'Video tidak dapat dimuat' : 'Playlist video belum aktif'}
                  </p>
                  <p class="mt-1 max-w-md text-xs leading-relaxed">
                    Tambahkan video dari menu dashboard Kelola Video agar media informasi tampil di section ini.
                  </p>
                </div>
              }
            >
              {(video) => (
                <div class="relative h-full w-full overflow-hidden bg-black">
                  <iframe
                    data-video-key={videoFrameKey()}
                    src={getEmbedUrl(video().videoUrl, video().videoType)}
                    class="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                    referrerpolicy="strict-origin-when-cross-origin"
                    onError={() => setVideoError(true)}
                    title={video().title}
                  />
                </div>
              )}
            </Show>
            <Show when={videos().length > 1}>
              <div class="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-2 bg-gradient-to-t from-black/48 to-transparent px-4 py-2">
                <For each={videos()}>
                  {(_, index) => (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentVideoIndex(index());
                        setVideoError(false);
                        setVideoFrameKey((prev) => prev + 1);
                      }}
                      class="flex h-10 min-w-10 items-center justify-center rounded-full"
                      aria-label={`Video ${index() + 1}`}
                    >
                      <span
                        class={`h-2 w-2 rounded-full transition-all ${
                          currentVideoIndex() === index()
                            ? 'w-6 bg-[#C96B2C]'
                            : 'bg-[#CDA27E] hover:bg-[#B85D22] dark:bg-white/30 dark:hover:bg-white/55'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </For>
              </div>
            </Show>
          </CardContent>
          </Card>

          <div class="grid min-h-0 gap-3 self-stretch xl:grid-rows-2">
            <Card class="flex min-h-[12.5rem] flex-col overflow-hidden border-[#EBC7A8]/80 bg-white/72 dark:border-white/10 dark:bg-white/[0.045] xl:min-h-0">
              <CardHeader class="border-b border-[#F0D5BE]/80 bg-gradient-to-r from-white/72 to-[#FFF0E3]/76 py-2.5 dark:border-white/10 dark:from-white/[0.05] dark:to-[#3A2317]/40">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <h3 class="text-2xl font-black leading-snug tracking-[-0.04em] text-[#3B2417] dark:text-[#FFF1E6] sm:text-3xl lg:text-4xl">Antrean Berikutnya</h3>
                  <CardDescription class="text-xs">Antrean yang akan dilayani selanjutnya</CardDescription>
                </div>
                <span class="rounded-full border border-[#EBC7A8] bg-white/70 px-3 py-1 text-xs font-bold text-[#9A4E1E] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">NEXT</span>
              </div>
            </CardHeader>
              <CardContent class="flex flex-grow items-center justify-center p-3" aria-live="polite" aria-atomic="true">
              <Show
                when={nextQueue()}
                fallback={
                  <div class="max-w-sm py-3 text-center text-[#8B6B55] dark:text-[#D1B199]">
                    <div class="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-[1rem] border border-dashed border-[#E0B58F] bg-[#FFF4EA]/80 dark:border-white/10 dark:bg-white/[0.04]">
                      <ArrowRight class="h-6 w-6 opacity-55" />
                    </div>
                    <p class="text-base font-bold tracking-[-0.02em] text-[#4A2D1D] dark:text-[#FBE7D8]">Tidak ada antrean berikutnya</p>
                    <p class="mt-2 text-sm leading-relaxed">Board akan menampilkan nomor besar saat antrean baru masuk.</p>
                  </div>
                }
              >
                {(queue) => (
                  <div class="flex h-full w-full flex-col justify-center rounded-lg border px-4 py-3">
                    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
                      <div>
                        <p class="text-base text-muted-foreground">Nomor Antrean</p>
                        <p class="text-5xl font-black tracking-[-0.05em] md:text-7xl">
                          {queue().queueNumber}-{formatQueueTime(queue().createdAt)}
                        </p>
                        <div class="mt-3">{queueTypeBadge(queue().queueType)}</div>
                      </div>
                      <div class="text-left sm:text-right">
                        <p class="text-2xl font-bold text-muted-foreground sm:text-3xl">Layanan</p>
                        <p class="mt-1 text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">{queue().serviceName}</p>
                      </div>
                    </div>
                  </div>
                )}
              </Show>
            </CardContent>
          </Card>

            <Card class="flex min-h-[12.5rem] flex-col overflow-hidden border-[#EBC7A8]/80 bg-white/72 dark:border-white/10 dark:bg-white/[0.045] xl:min-h-0">
              <CardHeader class="border-b border-[#F0D5BE]/80 bg-gradient-to-r from-white/72 to-[#FFF0E3]/76 py-2.5 dark:border-white/10 dark:from-white/[0.05] dark:to-[#3A2317]/40">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <h3 class="text-2xl font-black leading-snug tracking-[-0.04em] text-[#3B2417] dark:text-[#FFF1E6] sm:text-3xl lg:text-4xl">Sedang Dilayani</h3>
                  <CardDescription class="text-xs">Antrean yang saat ini sedang dilayani oleh petugas</CardDescription>
                </div>
                <span class="inline-flex items-center gap-2 rounded-full border border-[#EBC7A8] bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#9A4E1E] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">
                  <span class="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-300" /> Live
                </span>
              </div>
            </CardHeader>
              <CardContent class="flex flex-grow items-center justify-center p-3" aria-live="polite" aria-atomic="true">
              <Show
                when={servingQueues().length > 0}
                fallback={
                  <div class="flex h-full flex-col items-center justify-center px-4 py-3 text-center text-[#8B6B55] dark:text-[#D1B199]">
                    <div class="mb-2 flex h-14 w-14 items-center justify-center rounded-[1.1rem] bg-gradient-to-br from-[#FFF0E3] to-[#FFD4B4] text-[#B85D22] shadow-inner dark:from-white/[0.08] dark:to-white/[0.03] dark:text-[#F6C39C]">
                      <UserCog class="h-7 w-7 opacity-70" />
                    </div>
                    <p class="text-lg font-black tracking-[-0.03em] text-[#4A2D1D] dark:text-[#FBE7D8]">Belum ada antrean aktif</p>
                    <p class="mt-2 max-w-sm text-sm leading-relaxed">Saat petugas mulai melayani, nomor antrean akan muncul besar di panel utama ini.</p>
                  </div>
                }
              >
                <div class="flex h-full w-full flex-col justify-center space-y-3">
                  <For each={servingQueues()}>
                    {(queue) => (
                      <div class="flex h-full w-full flex-col justify-center rounded-lg border px-4 py-3">
                        <div class="flex flex-col gap-3">
                          <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
                            <div>
                              <p class="text-base text-muted-foreground">Nomor Antrean</p>
                              <p class="text-5xl font-black tracking-[-0.05em] md:text-7xl">
                                {queue.queueNumber}-{formatQueueTime(queue.createdAt)}
                              </p>
                              <div class="mt-3">{queueTypeBadge(queue.queueType)}</div>
                            </div>
                            <div class="text-left sm:max-w-[48%] sm:text-right">
                              <p class="text-2xl font-bold text-muted-foreground sm:text-3xl">Layanan</p>
                              <p class="mt-1 text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">{queue.serviceName}</p>
                              <p class="mt-4 text-xl font-bold text-muted-foreground sm:text-2xl">Dilayani oleh</p>
                              <p class="mt-1 text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">
                                {queue.adminName || 'Petugas PST'}
                              </p>
                            </div>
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
        </div>

        <footer class="mt-3 text-center text-[0.8125rem] leading-relaxed text-muted-foreground">
          Data terakhir diperbarui: {formattedUpdatedAt()}
        </footer>
      </div>
    </>
  );
}
