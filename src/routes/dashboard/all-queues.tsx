import { createSignal, createResource, createEffect, onCleanup } from 'solid-js';
import { Title } from '@solidjs/meta';
import { QueueTable } from '~/components/queue/queue-table';
import { QueueFiltersBar } from '~/components/queue/queue-filters';
import { getAllQueues, serveQueue, completeQueue, cancelQueue, type QueueFilters, type QueueItem } from '~/server/api/queue';
import { Download } from 'lucide-solid';
import { format } from 'date-fns';

function exportToCSV(data: QueueItem[]) {
  const headers = ['No. Antrean', 'Nama Pengunjung', 'Layanan', 'Tipe', 'Status', 'Waktu Daftar', 'Waktu Mulai', 'Waktu Selesai'];
  const rows = data.map((item) => [
    String(item.queueNumber).padStart(3, '0'),
    item.visitorName,
    item.serviceName,
    item.queueType,
    item.status,
    item.createdAt ? format(new Date(item.createdAt), 'dd/MM/yyyy HH:mm') : '',
    item.startTime ? format(new Date(item.startTime), 'dd/MM/yyyy HH:mm') : '',
    item.endTime ? format(new Date(item.endTime), 'dd/MM/yyyy HH:mm') : '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `antrean-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AllQueuesPage() {
  const [filters, setFilters] = createSignal<QueueFilters>({});
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);

  const [data, { refetch }] = createResource(
    () => filters(),
    (currentFilters) => getAllQueues(),
  );

  // Auto-refresh every 5 seconds
  let interval: ReturnType<typeof setInterval> | undefined;
  createEffect(() => {
    interval = setInterval(() => {
      void refetch();
    }, 5000);
  });
  onCleanup(() => {
    if (interval) clearInterval(interval);
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleServe = async (queueId: string) => {
    const result = await serveQueue(queueId);
    if (result.success) {
      showToast('Antrean berhasil dilayani', 'success');
      void refetch();
    } else {
      showToast(result.error ?? 'Gagal melayani antrean', 'error');
    }
  };

  const handleComplete = async (queueId: string) => {
    const result = await completeQueue(queueId);
    if (result.success) {
      showToast('Antrean berhasil diselesaikan', 'success');
      void refetch();
    } else {
      showToast(result.error ?? 'Gagal menyelesaikan antrean', 'error');
    }
  };

  const handleCancel = async (queueId: string, reason?: string) => {
    const result = await cancelQueue(queueId, reason);
    if (result.success) {
      showToast('Antrean berhasil dibatalkan', 'success');
      void refetch();
    } else {
      showToast(result.error ?? 'Gagal membatalkan antrean', 'error');
    }
  };

  const handleExport = () => {
    const currentData = data();
    if (currentData && currentData.length > 0) {
      exportToCSV(currentData);
      showToast('Data berhasil diekspor', 'success');
    } else {
      showToast('Tidak ada data untuk diekspor', 'error');
    }
  };

  return (
    <>
      <Title>Semua Antrean - Antrean PST</Title>
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Semua Antrean</h1>
          <button
            type="button"
            onClick={handleExport}
            class="inline-flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            <Download class="h-4 w-4" />
            Ekspor CSV
          </button>
        </div>

        {/* Filters */}
        <div class="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <QueueFiltersBar filters={filters()} onFiltersChange={setFilters} />
        </div>

        {/* Queue Table */}
        <div class="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <QueueTable
            data={data() ?? []}
            loading={data.loading}
            onServe={handleServe}
            onComplete={handleComplete}
            onCancel={handleCancel}
          />
        </div>

        {/* Toast Notification */}
        {toast() && (
          <div
            class={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
              toast()!.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {toast()!.message}
          </div>
        )}
      </div>
    </>
  );
}
