import { createSignal, createResource, createEffect, onCleanup } from 'solid-js';
import { Title } from '@solidjs/meta';
import { QueueTable } from '~/components/queue/queue-table';
import { QueueFiltersBar } from '~/components/queue/queue-filters';
import { getQueues, serveQueue, completeQueue, cancelQueue, type QueueFilters } from '~/server/api/queue';

export default function QueuePage() {
  const [filters, setFilters] = createSignal<QueueFilters>({});
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);

  const [data, { refetch }] = createResource(
    () => filters(),
    (currentFilters) => getQueues(currentFilters),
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

  return (
    <>
      <Title>Manajemen Antrean - Antrean PST</Title>
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Manajemen Antrean</h1>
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
