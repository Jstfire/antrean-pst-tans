import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { getAllQueues, getQueueYears, serveQueue, completeQueue, cancelQueue, type QueueItem, type QueueStatus } from '~/server/api/queue';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-solid';
import { APP_SHORT } from '~/lib/constants';
import { Select } from '~/components/ui/select';
import { DATE_RANGE_OPTIONS, resolvePeriodBounds, yearOptionsFromYears, type PeriodKey } from '~/lib/period-filter';

function formatDateTime(iso?: string | null) {
  if (!iso) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(iso));
}

function formatQueueTime(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatQueueNumber(queue: QueueItem) {
  return `${queue.queueNumber}-${formatQueueTime(queue.createdAt)}`;
}

function statusBadge(status: QueueStatus) {
  const map: Record<QueueStatus, string> = {
    WAITING: 'bg-yellow-50 text-yellow-800 ring-yellow-600/20',
    SERVING: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    COMPLETED: 'bg-green-50 text-green-700 ring-green-600/20',
    CANCELED: 'bg-red-50 text-red-700 ring-red-600/20',
  };
  const labelMap: Record<QueueStatus, string> = { WAITING: 'Menunggu', SERVING: 'Dilayani', COMPLETED: 'Selesai', CANCELED: 'Dibatalkan' };
  return <span class={`inline-flex rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${map[status]}`}>{labelMap[status]}</span>;
}

function typeBadge(type: string) {
  const online = type === 'ONLINE';
  return <span class={`inline-flex rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${online ? 'bg-orange-50 text-orange-700 ring-orange-600/20' : 'bg-green-50 text-green-700 ring-green-600/20'}`}>{online ? 'Online' : 'Offline'}</span>;
}

function SortIndicator(props: { active: boolean; direction: 'asc' | 'desc' }) {
  return (
    <svg
      class={`ml-1 inline-block h-3.5 w-3.5 transition-opacity ${props.active ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d={props.direction === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'}
      />
    </svg>
  );
}

export default function AllQueuesPage() {
  const [allData, setAllData] = createSignal<QueueItem[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [lastUpdatedAt, setLastUpdatedAt] = createSignal<Date | null>(null);
  const [searchTerm, setSearchTerm] = createSignal('');
  const [statusFilter, setStatusFilter] = createSignal<QueueStatus | 'ALL'>('ALL');
  const [periodFilter, setPeriodFilter] = createSignal<PeriodKey>('today');
  const [queueYearOptions, setQueueYearOptions] = createSignal(yearOptionsFromYears([]));
  const [pageSize, setPageSize] = createSignal(10);
  const [currentPage, setCurrentPage] = createSignal(1);
  const [sortColumn, setSortColumn] = createSignal<string>('queueNumber');
  const [sortDirection, setSortDirection] = createSignal<'asc' | 'desc'>('asc');
  const [selectedQueue, setSelectedQueue] = createSignal<QueueItem | null>(null);
  const [showDetail, setShowDetail] = createSignal(false);
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const items = await getAllQueues();
      setAllData(items);
      setLastUpdatedAt(new Date());
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    void fetchData();
    void getQueueYears().then((years) => setQueueYearOptions(yearOptionsFromYears(years))).catch(() => setQueueYearOptions([]));
  });

  const handleRefresh = () => {
    setLoading(true);
    void fetchData();
  };

  const handleSort = (column: string) => {
    if (sortColumn() === column) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const filteredQueues = createMemo(() => {
    let result = [...allData()];
    const { dateFrom, dateTo } = resolvePeriodBounds(periodFilter());
    if (dateFrom && dateTo) {
      const fromMs = new Date(dateFrom).getTime();
      const toMs = new Date(dateTo).getTime();
      result = result.filter((q) => {
        const createdAtMs = new Date(q.createdAt).getTime();
        return createdAtMs >= fromMs && createdAtMs < toMs;
      });
    }
    if (statusFilter() !== 'ALL') result = result.filter((q) => q.status === statusFilter());
    const term = searchTerm().toLowerCase();
    if (term) {
      result = result.filter(
        (q) =>
          q.visitorName.toLowerCase().includes(term) ||
          q.queueNumber.toString().includes(term) ||
          q.serviceName.toLowerCase().includes(term)
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      if (sortColumn() === 'queueNumber') cmp = a.queueNumber - b.queueNumber;
      else if (sortColumn() === 'visitorName') cmp = a.visitorName.localeCompare(b.visitorName);
      else if (sortColumn() === 'serviceName') cmp = a.serviceName.localeCompare(b.serviceName);
      else if (sortColumn() === 'status') cmp = a.status.localeCompare(b.status);
      else if (sortColumn() === 'createdAt') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortDirection() === 'asc' ? cmp : -cmp;
    });
    return result;
  });

  const totalPages = createMemo(() => Math.ceil(filteredQueues().length / pageSize()));

  const paginatedQueues = createMemo(() => {
    const start = (currentPage() - 1) * pageSize();
    return filteredQueues().slice(start, start + pageSize());
  });

  const changePage = (page: number) => setCurrentPage(page);

  const handleServe = async (queueId: string) => {
    const result = await serveQueue(queueId);
    showToast(result.success ? 'Antrean berhasil dilayani' : result.error ?? 'Gagal melayani antrean', result.success ? 'success' : 'error');
    void fetchData();
  };

  const handleComplete = async (queueId: string) => {
    const result = await completeQueue(queueId);
    showToast(result.success ? 'Antrean berhasil diselesaikan' : result.error ?? 'Gagal menyelesaikan antrean', result.success ? 'success' : 'error');
    void fetchData();
  };

  const handleCancel = async (queueId: string) => {
    const result = await cancelQueue(queueId);
    showToast(result.success ? 'Antrean berhasil dibatalkan' : result.error ?? 'Gagal membatalkan antrean', result.success ? 'success' : 'error');
    void fetchData();
  };

  return (
    <>
      <Title>Semua Antrean - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="w-full space-y-5">
        <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_14%,rgba(247,144,57,0.22),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
          <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Queue Archive</p>
          <h1 class="text-[2.25rem] font-semibold leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Semua Antrean</h1>
          <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">Telusuri seluruh histori antrean PST dengan pencarian cepat, status operasional, pagination, dan aksi detail.</p>
        </section>

        <div class="rounded-[1.4rem] border border-white/70 bg-white/78 text-card-foreground shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
          <div class="space-y-3 p-4">
            <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div class="relative w-full lg:max-w-md">
                <input
                  id="all-queues-search"
                  type="text"
                  placeholder="Cari nama, nomor antrean, atau layanan..."
                  class="min-h-11 w-full rounded-[0.95rem] border border-[#EBC7A8]/80 bg-white/74 px-3.5 py-2.5 pl-9 text-sm font-medium text-[#2C1B12] shadow-[0_12px_32px_-28px_rgba(92,44,12,0.7)] outline-none backdrop-blur placeholder:text-[#A0806A] focus:border-[#D9874A] focus:ring-2 focus:ring-[#C96B2C]/35 dark:border-white/10 dark:bg-white/[0.06] dark:text-[#FFF1E6] dark:placeholder:text-[#B08E78]"
                  value={searchTerm()}
                  onInput={(e) => { setSearchTerm(e.currentTarget.value); setCurrentPage(1); }}
                />
                <svg class="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </div>
              <div class="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
                <button type="button" disabled={loading()} onClick={handleRefresh} class="min-h-11 w-full shrink-0 rounded-[0.95rem] bg-gradient-to-r from-[#E78A42] to-[#B8551F] px-3.5 text-sm font-semibold text-white shadow-[0_16px_34px_-22px_rgba(184,85,31,0.85)] transition hover:from-[#D97832] hover:to-[#A94718] disabled:opacity-60 sm:w-auto">
                  {loading() ? 'Memperbarui...' : 'Perbarui Data'}
                </button>
                <p class="text-[0.8125rem] leading-relaxed text-muted-foreground sm:max-w-[260px]">
                  Terakhir diperbarui: {lastUpdatedAt() ? formatDateTime(lastUpdatedAt()!.toISOString()) : loading() ? 'Memuat data awal...' : 'Belum ada data'}
                </p>
              </div>
            </div>
            <div class="flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between">
              <div class="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                <p class="text-[0.78rem] font-medium text-muted-foreground">Periode</p>
                <Select options={DATE_RANGE_OPTIONS} value={periodFilter()} onChange={(v) => { setPeriodFilter(v as PeriodKey); setCurrentPage(1); }} class="w-full sm:w-[160px]" />
                <Select options={queueYearOptions()} value={periodFilter()} onChange={(v) => { setPeriodFilter(v as PeriodKey); setCurrentPage(1); }} class="w-full sm:w-[160px]" placeholder="Pilih Tahun" ariaLabel="Filter tahun antrean" />
              </div>
              <div class="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                <p class="text-[0.78rem] font-medium text-muted-foreground">Status</p>
                <div class="w-full overflow-x-auto pb-1 sm:w-auto">
                  <div class="flex w-max min-w-full gap-1 rounded-[1rem] border border-[#EBC7A8]/80 bg-white/62 p-1 shadow-[0_12px_32px_-28px_rgba(92,44,12,0.7)] backdrop-blur sm:min-w-0 sm:flex-wrap dark:border-white/10 dark:bg-white/[0.06]">
                    <For each={(['ALL','WAITING','SERVING','COMPLETED','CANCELED'] as const)}>{(value) => (
                      <button type="button" onClick={() => { setStatusFilter(value); setCurrentPage(1); }} class={`shrink-0 rounded-[0.8rem] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${statusFilter() === value ? 'bg-gradient-to-r from-[#E78A42] to-[#B8551F] text-white shadow-[0_12px_24px_-18px_rgba(184,85,31,0.8)]' : 'text-[#765541] hover:bg-[#FFF0E2] dark:text-[#D9B79E] dark:hover:bg-white/[0.08]'}`}>
                        {value === 'ALL' ? 'Semua Status' : value === 'WAITING' ? 'Menunggu' : value === 'SERVING' ? 'Sedang Dilayani' : value === 'COMPLETED' ? 'Selesai' : 'Dibatalkan'}
                      </button>
                    )}</For>
                  </div>
                </div>
              </div>
              <div class="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3 xl:justify-end">
                <p class="text-[0.78rem] font-medium text-muted-foreground">Per halaman</p>
                <Select
                  options={[
                    { value: '10', label: '10 / halaman' },
                    { value: '25', label: '25 / halaman' },
                    { value: '50', label: '50 / halaman' },
                    { value: '100', label: '100 / halaman' },
                  ]}
                  value={String(pageSize())}
                  onChange={(value) => { setPageSize(Number(value)); setCurrentPage(1); }}
                  class="w-full sm:w-[150px]"
                  ariaLabel="Jumlah baris per halaman"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-[1.4rem] border border-white/70 bg-white/78 text-card-foreground shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
          <Show when={!loading()} fallback={<div class="p-8 text-center text-muted-foreground">Memuat data antrean...</div>}>
            <Show when={paginatedQueues().length > 0} fallback={<div class="p-8 text-center text-muted-foreground">Tidak ada antrean yang sesuai dengan filter</div>}>
              <div class="w-full overflow-x-auto rounded-[1.15rem] border border-white/70 bg-white/78 shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
                <table class="w-full min-w-[960px] divide-y divide-[#EBC7A8]/50 text-sm dark:divide-white/10">
                  <thead class="bg-[#FFF4EA]/80 dark:bg-white/[0.06]">
                    <tr>
                      <th class="group cursor-pointer whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground" onClick={() => handleSort('queueNumber')}>No. Antrean <SortIndicator active={sortColumn() === 'queueNumber'} direction={sortDirection()} /></th>
                      <th class="group cursor-pointer whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground" onClick={() => handleSort('visitorName')}>Nama Pengunjung <SortIndicator active={sortColumn() === 'visitorName'} direction={sortDirection()} /></th>
                      <th class="group cursor-pointer whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground" onClick={() => handleSort('serviceName')}>Layanan <SortIndicator active={sortColumn() === 'serviceName'} direction={sortDirection()} /></th>
                      <th class="whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground">Tipe</th>
                      <th class="group cursor-pointer whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground" onClick={() => handleSort('status')}>Status <SortIndicator active={sortColumn() === 'status'} direction={sortDirection()} /></th>
                      <th class="group cursor-pointer whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground" onClick={() => handleSort('createdAt')}>Waktu Dibuat <SortIndicator active={sortColumn() === 'createdAt'} direction={sortDirection()} /></th>
                      <th class="whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground">SKD</th>
                      <th class="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">Aksi</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#EBC7A8]/50 dark:divide-white/10">
                    <For each={paginatedQueues()}>{(queue) => (
                      <tr class="transition-colors hover:bg-[#FFF4EA]/70 dark:hover:bg-white/[0.045]">
                        <td class="whitespace-nowrap px-4 py-3 font-semibold">{formatQueueNumber(queue)}</td>
                        <td class="px-3 py-3 font-medium"><span class="block max-w-[150px] truncate" title={queue.visitorName || '-'}>{queue.visitorName || '-'}</span></td>
                        <td class="px-3 py-3"><span class="block max-w-[160px] truncate" title={queue.serviceName || '-'}>{queue.serviceName || '-'}</span></td>
                        <td class="whitespace-nowrap px-4 py-3">{typeBadge(queue.queueType)}</td>
                        <td class="whitespace-nowrap px-4 py-3">{statusBadge(queue.status)}</td>
                        <td class="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">{formatDateTime(queue.createdAt)}</td>
                        <td class="whitespace-nowrap px-3 py-3">{queue.filledSKD ? <span class="inline-flex rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">Sudah</span> : <span class="inline-flex rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700">Belum</span>}</td>
                        <td class="px-3 py-3 text-right">
                          <div class="flex flex-wrap justify-end gap-2">
                            <button type="button" onClick={() => { setSelectedQueue(queue); setShowDetail(true); }} class="whitespace-nowrap rounded-md border border-input px-3 py-1.5 text-xs hover:bg-muted">Detail</button>
                            <Show when={queue.tempUuid || queue.trackingLink}>
                              <button type="button" onClick={async () => {
                                const key = queue.trackingLink || queue.tempUuid;
                                try {
                                  await navigator.clipboard.writeText(`${window.location.origin}/form-pengunjung/lacak?tracking=${key}`);
                                  showToast('Link tracking disalin ke clipboard', 'success');
                                } catch {
                                  showToast('Gagal menyalin link tracking', 'error');
                                }
                              }} class="whitespace-nowrap rounded-md border border-input px-3 py-1.5 text-xs text-foreground hover:bg-muted">Salin Link</button>
                            </Show>
                            <Show when={queue.status === 'WAITING'}>
                              <button type="button" onClick={() => void handleServe(queue.id)} class="whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">Layani</button>
                            </Show>
                            <Show when={queue.status === 'SERVING'}>
                              <button type="button" onClick={() => void handleComplete(queue.id)} class="whitespace-nowrap rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">Selesai</button>
                            </Show>
                            <Show when={queue.status === 'WAITING' || queue.status === 'SERVING'}>
                              <button type="button" onClick={() => void handleCancel(queue.id)} class="whitespace-nowrap rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground hover:opacity-90">Batalkan</button>
                            </Show>
                          </div>
                        </td>
                      </tr>
                    )}</For>
                  </tbody>
                </table>
              </div>
              <div class="flex flex-col gap-3 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <div>Menampilkan {Math.min((currentPage() - 1) * pageSize() + 1, filteredQueues().length)} hingga {Math.min(currentPage() * pageSize(), filteredQueues().length)} dari {filteredQueues().length} data</div>
                <div class="flex flex-wrap items-center gap-1 sm:justify-end">
                  <button type="button" aria-label="Halaman pertama" disabled={currentPage() === 1} onClick={() => changePage(1)} class="rounded-md border border-input p-1.5 hover:bg-muted disabled:opacity-40"><ChevronsLeft class="h-4 w-4" /></button>
                  <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage() === 1} onClick={() => changePage(currentPage() - 1)} class="rounded-md border border-input p-1.5 hover:bg-muted disabled:opacity-40"><ChevronLeft class="h-4 w-4" /></button>
                  <span class="px-2">Halaman {currentPage()} dari {totalPages()}</span>
                  <button type="button" aria-label="Halaman berikutnya" disabled={currentPage() === totalPages()} onClick={() => changePage(currentPage() + 1)} class="rounded-md border border-input p-1.5 hover:bg-muted disabled:opacity-40"><ChevronRight class="h-4 w-4" /></button>
                  <button type="button" aria-label="Halaman terakhir" disabled={currentPage() === totalPages()} onClick={() => changePage(totalPages())} class="rounded-md border border-input p-1.5 hover:bg-muted disabled:opacity-40"><ChevronsRight class="h-4 w-4" /></button>
                </div>
              </div>
            </Show>
          </Show>
        </div>

        <Show when={showDetail() && selectedQueue()}>
          <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#1B130D]/65 p-4 backdrop-blur-[1.5px]" role="dialog" aria-modal="true" aria-label="Detail antrean">
            <div class="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-md border border-input/90 bg-background p-4 shadow-[0_18px_40px_-24px_rgba(36,24,16,0.6)] sm:p-6">
              <h3 class="text-base font-medium leading-snug">Detail Antrean #{selectedQueue()!.queueNumber}</h3>
              <div class="mt-4 space-y-3 text-sm">
                <div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Status</span>{statusBadge(selectedQueue()!.status)}</div>
                <div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Tipe Antrean</span>{typeBadge(selectedQueue()!.queueType)}</div>
                <div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Pengunjung</span><span class="break-words font-medium">{selectedQueue()!.visitorName}</span></div>
                <div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Telepon</span><span class="break-words font-medium">{selectedQueue()!.visitorPhone || '-'}</span></div>
                <Show when={selectedQueue()!.visitorInstitution}><div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Institusi</span><span class="break-words font-medium">{selectedQueue()!.visitorInstitution}</span></div></Show>
                <div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Layanan</span><span class="break-words font-medium">{selectedQueue()!.serviceName}</span></div>
                <div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Waktu Daftar</span><span>{formatDateTime(selectedQueue()!.createdAt)}</span></div>
                <Show when={selectedQueue()!.startTime}><div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Waktu Mulai</span><span>{formatDateTime(selectedQueue()!.startTime)}</span></div></Show>
                <Show when={selectedQueue()!.endTime}><div class="flex flex-col gap-1 border-b border-border py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Waktu Selesai</span><span>{formatDateTime(selectedQueue()!.endTime)}</span></div></Show>
                <Show when={selectedQueue()!.adminName}><div class="flex flex-col gap-1 py-2 sm:flex-row sm:justify-between"><span class="text-muted-foreground">Petugas</span><span class="break-words font-medium">{selectedQueue()!.adminName}</span></div></Show>
              </div>
              <div class="mt-6 flex justify-end">
                <button type="button" onClick={() => setShowDetail(false)} class="w-full rounded-md border border-input px-4 py-2 text-sm hover:bg-muted sm:w-auto">Tutup</button>
              </div>
            </div>
          </div>
        </Show>

        <Show when={toast()}>
          <div role="alert" class={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-3 text-sm font-medium shadow-lg ${toast()!.type === 'success' ? 'bg-green-600 text-white dark:bg-green-500' : toast()!.type === 'error' ? 'bg-red-600 text-white dark:bg-red-500' : 'bg-orange-600 text-white dark:bg-orange-500'}`}>{toast()!.message}</div>
        </Show>
      </div>
    </>
  );
}
