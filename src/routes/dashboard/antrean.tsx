import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { getQueues, getQueueYears, serveQueue, completeQueue, cancelQueue, type QueueItem, type QueueStatus } from '~/server/api/queue';
import { updateSkdStatus } from '~/server/api/visitor';
import { sendWaBotReminder } from '~/server/api/wa-bot-config';
import { formatDistance } from 'date-fns';
import { id } from 'date-fns/locale';
import { Select } from '~/components/ui/select';
import { useAuth } from '~/lib/auth-context';
import { DATE_RANGE_OPTIONS, resolvePeriodBounds, yearOptionsFromYears, type PeriodKey } from '~/lib/period-filter';
import { ORG_NAME, APP_SHORT } from '~/lib/constants';
import { getSkdWaTemplate } from '~/lib/skd-config';

const STATUSES: Array<{ value: QueueStatus; label: string; title: string; description: string; empty: string }> = [
  { value: 'WAITING', label: 'Menunggu', title: 'Antrean Menunggu', description: 'Daftar pengunjung yang sedang menunggu untuk dilayani.', empty: 'Tidak ada antrean menunggu.' },
  { value: 'SERVING', label: 'Sedang Dilayani', title: 'Antrean Sedang Dilayani', description: 'Daftar pengunjung yang sedang dalam proses pelayanan.', empty: 'Tidak ada antrean yang sedang dilayani.' },
  { value: 'COMPLETED', label: 'Selesai', title: 'Antrean Selesai', description: 'Daftar pengunjung yang telah selesai dilayani.', empty: 'Tidak ada antrean yang telah selesai.' },
  { value: 'CANCELED', label: 'Batal', title: 'Antrean Dibatalkan', description: 'Daftar pengunjung yang antreannya dibatalkan.', empty: 'Tidak ada antrean yang dibatalkan.' },
];

function formatQueueTime(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getWaitingTime(createdAt: string): string {
  try {
    return formatDistance(new Date(createdAt), new Date(), { addSuffix: false, locale: id });
  } catch {
    return '-';
  }
}

function formatDateTime(iso?: string | null) {
  if (!iso) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(iso));
}

function typeBadge(type: string) {
  const online = type === 'ONLINE';
  return <span class={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${online ? 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-950/30 dark:text-orange-300 dark:ring-orange-500/30' : 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/30 dark:text-green-300 dark:ring-green-500/30'}`}>{online ? 'Online' : 'Offline'}</span>;
}

function formatPhoneForWhatsApp(phone: string): string {
  let clean = phone.replace(/\s+/g, '');
  if (clean.startsWith('+62')) clean = clean.substring(1);
  else if (clean.startsWith('0')) clean = '62' + clean.substring(1);
  else if (!clean.startsWith('62')) clean = '62' + clean;
  return clean;
}

function defaultSkdReminderMessage(queue: QueueItem): string {
  return getSkdWaTemplate(queue.visitorName, ORG_NAME);
}

export default function QueuePage() {
  const auth = useAuth();
  const [activeTab, setActiveTab] = createSignal<QueueStatus>('WAITING');
  const [dateFilter, setDateFilter] = createSignal<PeriodKey>('today');
  const [queueYearOptions, setQueueYearOptions] = createSignal(yearOptionsFromYears([]));
  const [queues, setQueues] = createSignal<QueueItem[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [lastUpdatedAt, setLastUpdatedAt] = createSignal<Date | null>(null);
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [continueCandidate, setContinueCandidate] = createSignal<QueueItem | null>(null);
  const [remindQueue, setRemindQueue] = createSignal<QueueItem | null>(null);
  const [reminderMessage, setReminderMessage] = createSignal('');
  const [reminderError, setReminderError] = createSignal<string | null>(null);
  const [sendingReminder, setSendingReminder] = createSignal(false);

  const activeMeta = () => STATUSES.find((s) => s.value === activeTab()) ?? STATUSES[0];
  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async (status = activeTab(), filter = dateFilter()) => {
    setLoading(true);
    try {
      const allItems = await getQueues();
      const { dateFrom, dateTo } = resolvePeriodBounds(filter);
      const fromMs = dateFrom ? new Date(dateFrom).getTime() : null;
      const toMs = dateTo ? new Date(dateTo).getTime() : null;

      const items = allItems.filter((item) => {
        if (item.status !== status) return false;
        if (fromMs === null || toMs === null) return true;
        const createdAtMs = new Date(item.createdAt).getTime();
        return createdAtMs >= fromMs && createdAtMs < toMs;
      });

      setQueues(items);
      setLastUpdatedAt(new Date());
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    void fetchData();
    void getQueueYears().then((years) => setQueueYearOptions(yearOptionsFromYears(years))).catch(() => setQueueYearOptions([]));
  });

  const changeTab = (status: QueueStatus) => {
    setActiveTab(status);
    void fetchData(status, dateFilter());
  };

  const changeDateFilter = (value: PeriodKey) => {
    setDateFilter(value);
    void fetchData(activeTab(), value);
  };

  const handleServe = async (queueId: string) => {
    const result = await serveQueue(queueId);
    showToast(result.success ? 'Antrean sedang dilayani' : result.error ?? 'Gagal memulai pelayanan antrean', result.success ? 'success' : 'error');
    void fetchData();
  };

  const handleComplete = async (queueId: string) => {
    const result = await completeQueue(queueId);
    if (result.success) {
      showToast('Antrean telah selesai dilayani', 'success');
      const waiting = await getQueues({ status: 'WAITING', ...resolvePeriodBounds(dateFilter()) });
      setContinueCandidate(waiting[0] ?? null);
    } else {
      showToast(result.error ?? 'Gagal menyelesaikan antrean', 'error');
    }
    void fetchData();
  };

  const handleCancel = async (queueId: string) => {
    const result = await cancelQueue(queueId);
    showToast(result.success ? 'Antrean telah dibatalkan' : result.error ?? 'Gagal membatalkan antrean', result.success ? 'success' : 'error');
    void fetchData();
  };

  const handleSkd = async (queueId: string, filled: boolean) => {
    const result = await updateSkdStatus(queueId, filled);
    showToast(result.success ? (filled ? 'SKD ditandai telah diisi' : 'SKD ditandai belum diisi') : result.error?.message ?? 'Gagal mengubah status SKD', result.success ? 'success' : 'error');
    void fetchData();
  };

  const copyTracking = async (queue: QueueItem) => {
    const key = queue.trackingLink || queue.tempUuid;
    if (!key) return showToast('Link tracking tidak tersedia', 'error');
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/form-pengunjung/lacak?id=${key}`);
      showToast('Link tracking disalin ke clipboard', 'success');
    } catch {
      showToast('Gagal menyalin link tracking', 'error');
    }
  };

  const openRemindDialog = (queue: QueueItem) => {
    setRemindQueue(queue);
    setReminderMessage(defaultSkdReminderMessage(queue));
    setReminderError(null);
  };

  const prepareWhatsAppReminder = async () => {
    const queue = remindQueue();
    if (!queue?.visitorPhone) return;
    setSendingReminder(true);
    setReminderError(null);
    try {
      window.open(`https://wa.me/${formatPhoneForWhatsApp(queue.visitorPhone)}?text=${encodeURIComponent(reminderMessage())}`, '_blank', 'noopener,noreferrer');
      showToast('Link WhatsApp berhasil dibuka', 'success');
      setRemindQueue(null);
    } catch {
      setReminderError('Terjadi kesalahan saat menyiapkan pengingat WhatsApp');
    } finally {
      setSendingReminder(false);
    }
  };

  const sendBotReminder = async () => {
    const queue = remindQueue();
    if (!queue?.visitorPhone) return;
    setSendingReminder(true);
    setReminderError(null);
    const result = await sendWaBotReminder({ phoneNumber: queue.visitorPhone, message: reminderMessage() });
    if (result.success) {
      showToast('Pengingat SKD berhasil dikirim via WA Bot', 'success');
      setRemindQueue(null);
    } else {
      const message = result.error?.message ?? 'Gagal mengirim pengingat via WA Bot';
      setReminderError(message);
      showToast(message, 'error');
    }
    setSendingReminder(false);
  };

  const actions = (queue: QueueItem) => {
    const currentUsername = auth.user?.username;
    const ownedByCurrentUser = !!currentUsername && !!queue.adminUsername && queue.adminUsername === currentUsername;

    return (
      <div class="flex flex-wrap justify-end gap-2">
        <Show when={!queue.filledSKD && queue.visitorPhone}>
          <button type="button" onClick={() => openRemindDialog(queue)} class="inline-flex items-center gap-1 rounded-md border border-input px-3 py-1.5 text-xs font-medium hover:bg-muted">
            <svg class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            <span>Ingatkan SKD</span>
          </button>
        </Show>
        <Show when={queue.status === 'WAITING'}>
          <button type="button" onClick={() => void handleServe(queue.id)} class="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">Layani</button>
          <button type="button" onClick={() => void handleCancel(queue.id)} class="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground hover:opacity-90">Batalkan</button>
        </Show>
        <Show when={queue.status === 'SERVING' && ownedByCurrentUser}>
          <button type="button" onClick={() => void handleComplete(queue.id)} class="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">Selesai</button>
          <button type="button" onClick={() => void handleCancel(queue.id)} class="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground hover:opacity-90">Batalkan</button>
        </Show>
        <Show when={queue.status === 'SERVING' && queue.adminName && !ownedByCurrentUser}>
          <span class="inline-flex items-center px-1 text-xs text-muted-foreground">Sedang dilayani oleh {queue.adminName}</span>
        </Show>
      </div>
    );
  };

  return (
    <>
      <Title>Manajemen Antrean - {APP_SHORT}</Title>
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
          <div class="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Queue Desk</p>
              <h1 class="text-[2.25rem] font-semibold leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Manajemen Antrean</h1>
              <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">Kelola antrean pengunjung PST secara langsung dengan kontrol status, SKD, tracking, dan pengingat layanan.</p>
              <div class="mt-3 inline-flex rounded-full border border-white/70 bg-white/62 px-3 py-1 text-xs font-medium text-[#765541] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#D9B79E]">
                Data per: {lastUpdatedAt() ? formatDateTime(lastUpdatedAt()!.toISOString()) : loading() ? 'Memuat data awal...' : 'Belum ada data'}
              </div>
            </div>
            <div class="w-full rounded-[1.25rem] border border-white/70 bg-white/56 p-2 shadow-[0_18px_54px_-42px_rgba(92,44,12,0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055] sm:w-auto lg:min-w-[34rem]">
              <div class="grid w-full gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center">
                <Select
                  options={DATE_RANGE_OPTIONS}
                  value={dateFilter()}
                  onChange={(v) => changeDateFilter(v as PeriodKey)}
                />
                <Select
                  options={queueYearOptions()}
                  value={dateFilter()}
                  onChange={(v) => changeDateFilter(v as PeriodKey)}
                  placeholder="Pilih Tahun" ariaLabel="Filter tahun antrean"
                />
                <button type="button" disabled={loading()} onClick={() => void fetchData()} class="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-[0.95rem] bg-gradient-to-r from-[#E78A42] to-[#B8551F] px-3.5 text-sm font-semibold text-white shadow-[0_16px_34px_-22px_rgba(184,85,31,0.85)] transition hover:from-[#D97832] hover:to-[#A94718] disabled:opacity-60 sm:col-span-2 lg:col-span-1 lg:w-auto">
                  <svg class={`mr-2 h-4 w-4 ${loading() ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  {loading() ? 'Memperbarui...' : 'Perbarui Data'}
                </button>
              </div>
            </div>
        </div>
        </section>

        <div>
          <div class="grid w-full grid-cols-4 gap-1 rounded-[1rem] border border-[#EBC7A8]/80 bg-white/62 p-1 shadow-[0_12px_32px_-28px_rgba(92,44,12,0.7)] backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
            <For each={STATUSES}>{(status) => (
              <button type="button" onClick={() => changeTab(status.value)} class={`inline-flex min-h-9 min-w-0 items-center justify-center rounded-[0.8rem] border border-transparent px-1 py-1 text-[0.68rem] font-semibold leading-tight transition-colors min-[420px]:text-xs sm:px-2 sm:text-sm ${activeTab() === status.value ? 'border-[#D97933]/35 bg-gradient-to-r from-[#E78A42] to-[#B8551F] text-white shadow-[0_12px_28px_-20px_rgba(184,85,31,0.85)]' : 'text-[#765541] hover:bg-[#FFF0E2] dark:text-[#D9B79E] dark:hover:bg-white/[0.08]'}`}>{status.label}</button>
            )}</For>
          </div>

          <div class="mt-2 rounded-[1.4rem] border border-white/70 bg-white/78 text-card-foreground shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
            <div class="grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-5 py-5">
              <div class="text-base font-medium leading-snug">{activeMeta().title}</div>
              <div class="text-[0.8125rem] leading-relaxed text-muted-foreground">{activeMeta().description}</div>
            </div>
            <div class="px-6 pb-6">
              <Show when={!loading()} fallback={<div class="p-8 text-center text-muted-foreground">Memuat data antrean...</div>}>
                <Show when={queues().length > 0} fallback={<p class="text-muted-foreground">{activeMeta().empty}</p>}>
                  <div class="overflow-x-auto rounded-[1.15rem] border border-white/70 bg-white/78 shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
                    <table class="min-w-full text-sm">
                      <thead class="border-b border-[#EBC7A8]/70 bg-[#FFF4EA]/80 dark:border-white/10 dark:bg-white/[0.06]">
                        <tr>
                          <th class="h-10 w-16 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">No</th>
                          <th class="h-10 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Nama</th>
                          <th class="h-10 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Layanan</th>
                          <th class="h-10 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Tipe</th>
                          <th class="h-10 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Waktu</th>
                          <th class="h-10 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Status SKD</th>
                          <th class="h-10 px-2 text-left align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Link Tracking</th>
                          <th class="h-10 px-2 text-right align-middle text-[0.78rem] font-medium text-muted-foreground whitespace-nowrap">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={queues()}>{(queue) => (
                          <tr class="border-b border-[#EBC7A8]/50 transition-colors last:border-b-0 hover:bg-[#FFF4EA]/70 dark:border-white/10 dark:hover:bg-white/[0.045]">
                            <td class="px-2 py-2 align-middle font-medium">{queue.queueNumber}-{formatQueueTime(queue.createdAt)}</td>
                            <td class="px-2 py-2 align-middle">
                              <div>
                                <p>{queue.visitorName || '-'}</p>
                                <p class="text-muted-foreground text-xs">{queue.visitorInstitution || '-'}</p>
                                <p class="text-muted-foreground text-xs">{queue.visitorPhone || '-'}</p>
                              </div>
                            </td>
                            <td class="px-2 py-2 align-middle">{queue.serviceName || '-'}</td>
                            <td class="px-2 py-2 align-middle">{typeBadge(queue.queueType)}</td>
                            <td class="px-2 py-2 align-middle"><p class="text-muted-foreground text-xs">{getWaitingTime(queue.createdAt)}</p></td>
                            <td class="px-2 py-2 align-middle">
                              <div class="flex items-center space-x-2">
                                <span class={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${queue.filledSKD ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/30 dark:text-green-300 dark:ring-green-500/30' : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-500/30'}`}>{queue.filledSKD ? 'Sudah Diisi' : 'Belum Diisi'}</span>
                                <button type="button" onClick={() => void handleSkd(queue.id, !queue.filledSKD)} class="h-6 text-xs text-primary hover:underline">{queue.filledSKD ? 'Tandai Belum' : 'Tandai Sudah'}</button>
                              </div>
                            </td>
                            <td class="px-2 py-2 align-middle">
                              <Show when={queue.trackingLink || queue.tempUuid} fallback={<span class="text-muted-foreground text-xs">-</span>}>
                                <button type="button" onClick={() => void copyTracking(queue)} class="h-8 rounded-md border border-input px-3 text-xs hover:bg-muted">Salin Link</button>
                              </Show>
                            </td>
                            <td class="px-2 py-2 text-right align-middle">{actions(queue)}</td>
                          </tr>
                        )}</For>
                      </tbody>
                    </table>
                  </div>
                </Show>
              </Show>
            </div>
          </div>
        </div>

        <Show when={continueCandidate()}>
          <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#1B130D]/65 p-4 backdrop-blur-[1.5px]" role="dialog" aria-modal="true" aria-label="Lanjut ke pengunjung berikutnya">
            <div class="w-full max-w-md rounded-md border border-input/90 bg-background p-6 shadow-[0_18px_40px_-24px_rgba(36,24,16,0.6)]">
              <h3 class="text-base font-medium leading-snug">Lanjut ke Pengunjung Berikutnya?</h3>
              <div class="space-y-2 py-4">
                <p>Pengunjung berikutnya: <strong>{continueCandidate()!.visitorName}</strong></p>
                <p>Nomor Antrean: <strong>{continueCandidate()!.queueNumber}</strong></p>
                <p>Layanan: <strong>{continueCandidate()!.serviceName}</strong></p>
              </div>
              <div class="flex justify-end space-x-2">
                <button type="button" onClick={() => setContinueCandidate(null)} class="rounded-md border border-input px-4 py-2 text-sm hover:bg-muted">Nanti Saja</button>
                <button type="button" onClick={() => { const q = continueCandidate(); setContinueCandidate(null); if (q) void handleServe(q.id); }} class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">Ya, Layani Sekarang</button>
              </div>
            </div>
          </div>
        </Show>

        <Show when={remindQueue()}>
          <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#1B130D]/65 p-4 backdrop-blur-[1.5px]" role="dialog" aria-modal="true" aria-label="Kirim pengingat SKD">
            <div class="w-full max-w-lg rounded-md border border-input/90 bg-background p-6 shadow-[0_18px_40px_-24px_rgba(36,24,16,0.6)]">
              <h3 class="text-base font-medium leading-snug">Kirim Pengingat SKD</h3>
              <div class="space-y-4 py-4">
                <div class="space-y-2">
                  <p>Pengunjung: <strong>{remindQueue()!.visitorName}</strong></p>
                  <p>No. HP: <strong>{remindQueue()!.visitorPhone}</strong></p>
                </div>
                <div class="space-y-2">
                  <label for="reminder-message" class="text-sm font-medium">Pesan Pengingat:</label>
                  <textarea id="reminder-message" rows="4" value={reminderMessage()} onInput={(e) => setReminderMessage(e.currentTarget.value)} class="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50" placeholder="Ketik pesan di sini..." />
                </div>
                <Show when={reminderError()}>
                  <div class="flex items-start gap-2 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                    <svg class="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <div>{reminderError()}</div>
                  </div>
                </Show>
              </div>
              <div class="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setRemindQueue(null)} class="rounded-md border border-input px-4 py-2 text-sm hover:bg-muted">Batal</button>
                <div class="flex flex-1 justify-end gap-2">
                  <button type="button" disabled={sendingReminder()} onClick={() => void prepareWhatsAppReminder()} class="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.04 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                    Kirim via WA Direct
                  </button>
                  <button type="button" disabled={sendingReminder()} onClick={() => void sendBotReminder()} class="inline-flex items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:opacity-90 disabled:opacity-60">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    Kirim via WA Bot
                  </button>
                </div>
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
