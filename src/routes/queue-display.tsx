import { Title } from '@solidjs/meta';
import { createSignal, createEffect, onCleanup, Show, For } from 'solid-js';
import { getQueues, type QueueItem } from '~/server/api/queue';

interface DisplayQueue {
  id: string;
  queueNumber: number;
  serviceName: string;
  visitorName: string;
}

export default function QueueDisplay() {
  const [currentTime, setCurrentTime] = createSignal(new Date());
  const [serving, setServing] = createSignal<DisplayQueue | null>(null);
  const [waiting, setWaiting] = createSignal<DisplayQueue[]>([]);
  const [prevServing, setPrevServing] = createSignal<string | null>(null);
  const [animating, setAnimating] = createSignal(false);

  // Update clock every second
  const clockInterval = setInterval(() => {
    setCurrentTime(new Date());
  }, 1000);

  // Fetch queue data
  const fetchData = async () => {
    try {
      const servingItems = await getQueues({ status: 'SERVING' });
      const waitingItems = await getQueues({ status: 'WAITING' });

      const currentServing = servingItems.length > 0 ? servingItems[0] : null;

      // Detect change for animation
      if (currentServing && currentServing.id !== prevServing()) {
        setAnimating(true);
        setPrevServing(currentServing.id);
        setTimeout(() => setAnimating(false), 600);
      }

      if (currentServing) {
        setServing({
          id: currentServing.id,
          queueNumber: currentServing.queueNumber,
          serviceName: currentServing.serviceName,
          visitorName: currentServing.visitorName,
        });
      } else {
        setServing(null);
      }

      setWaiting(
        waitingItems.slice(0, 5).map((item: QueueItem) => ({
          id: item.id,
          queueNumber: item.queueNumber,
          serviceName: item.serviceName,
          visitorName: item.visitorName,
        }))
      );
    } catch {
      // Silently retry on next interval
    }
  };

  // Initial fetch and auto-refresh every 3 seconds
  fetchData();
  const refreshInterval = setInterval(fetchData, 3000);

  onCleanup(() => {
    clearInterval(clockInterval);
    clearInterval(refreshInterval);
  });

  const formatDate = (date: Date): string => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const padQueueNumber = (num: number): string => {
    return String(num).padStart(3, '0');
  };

  return (
    <>
      <Title>Display Antrean - BPS Buton Selatan</Title>
      <div class="flex min-h-screen flex-col bg-gray-900 text-white">
        {/* Header */}
        <header class="border-b border-gray-700 bg-gradient-to-r from-blue-900 to-blue-800 px-6 py-4">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-2xl font-bold tracking-wide md:text-3xl lg:text-4xl">
                Antrean Pelayanan Statistik Terpadu
              </h1>
              <p class="mt-1 text-lg text-blue-200 md:text-xl">BPS Buton Selatan</p>
            </div>
            <div class="text-right">
              <p class="text-lg text-blue-200 md:text-xl">{formatDate(currentTime())}</p>
              <p class="text-3xl font-bold tabular-nums md:text-4xl">{formatTime(currentTime())}</p>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main class="flex flex-1 flex-col gap-6 p-6 lg:flex-row lg:gap-8 lg:p-8">
          {/* Currently serving */}
          <section class="flex flex-1 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-green-900/50 to-green-800/30 border border-green-700/50 p-8">
            <h2 class="mb-4 text-2xl font-semibold text-green-300 uppercase tracking-wider md:text-3xl">
              Sedang Dilayani
            </h2>
            <Show
              when={serving()}
              fallback={
                <div class="text-center">
                  <p class="text-4xl text-gray-400 md:text-5xl">---</p>
                  <p class="mt-4 text-xl text-gray-500">Belum ada antrean</p>
                </div>
              }
            >
              {(current) => (
                <div
                  class={`text-center transition-all duration-500 ${animating() ? 'scale-110 opacity-0' : 'scale-100 opacity-100'}`}
                >
                  <p class="text-8xl font-black tabular-nums text-green-400 md:text-9xl lg:text-[10rem]">
                    {padQueueNumber(current().queueNumber)}
                  </p>
                  <p class="mt-4 text-2xl font-medium text-green-200 md:text-3xl">
                    {current().serviceName}
                  </p>
                  <p class="mt-2 text-xl text-gray-300 md:text-2xl">
                    {current().visitorName}
                  </p>
                </div>
              )}
            </Show>
          </section>

          {/* Waiting list */}
          <section class="flex flex-col rounded-2xl border border-gray-700 bg-gray-800/50 p-6 lg:w-96">
            <h2 class="mb-4 text-center text-2xl font-semibold text-yellow-300 uppercase tracking-wider">
              Antrean Berikutnya
            </h2>
            <Show
              when={waiting().length > 0}
              fallback={
                <div class="flex flex-1 items-center justify-center">
                  <p class="text-xl text-gray-500">Tidak ada antrean menunggu</p>
                </div>
              }
            >
              <div class="flex flex-1 flex-col gap-3">
                <For each={waiting()}>
                  {(item, index) => (
                    <div
                      class={`flex items-center justify-between rounded-xl border border-gray-600 bg-gray-700/50 px-5 py-4 transition-all duration-300 ${index() === 0 ? 'border-yellow-500/50 bg-yellow-900/20' : ''}`}
                    >
                      <div class="flex items-center gap-4">
                        <span class="text-3xl font-bold tabular-nums text-yellow-400 md:text-4xl">
                          {padQueueNumber(item.queueNumber)}
                        </span>
                      </div>
                      <div class="text-right">
                        <p class="text-base font-medium text-gray-200 md:text-lg">{item.serviceName}</p>
                        <p class="text-sm text-gray-400">{item.visitorName}</p>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </section>
        </main>

        {/* Footer */}
        <footer class="border-t border-gray-700 bg-gray-800/50 px-6 py-3 text-center">
          <p class="text-sm text-gray-400">
            Sistem Antrean PST &mdash; BPS Kabupaten Buton Selatan
          </p>
        </footer>
      </div>
    </>
  );
}
