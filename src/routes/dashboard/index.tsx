import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { For } from 'solid-js';
import { ListOrdered, Users, BarChart3, Clock } from 'lucide-solid';
import type { Component } from 'solid-js';

const stats = [
  {
    title: 'Antrean Hari Ini',
    value: '24',
    description: 'Total pengunjung',
    icon: ListOrdered,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-900/30',
  },
  {
    title: 'Sedang Dilayani',
    value: '3',
    description: 'Pengunjung aktif',
    icon: Users,
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-900/30',
  },
  {
    title: 'Rata-rata Waktu',
    value: '12 min',
    description: 'Waktu pelayanan',
    icon: Clock,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-900/30',
  },
  {
    title: 'Selesai',
    value: '18',
    description: 'Sudah dilayani',
    icon: BarChart3,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-900/30',
  },
];

const DashboardIndex: Component = () => {
  return (
    <div class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Dashboard
        </h2>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Ringkasan sistem antrean PST hari ini
        </p>
      </div>

      {/* Stats grid */}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <For each={stats}>
          {(stat) => (
            <Card>
              <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle class="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {stat.title}
                </CardTitle>
                <div class={`rounded-md p-2 ${stat.bg}`}>
                  <stat.icon size={18} class={stat.color} />
                </div>
              </CardHeader>
              <CardContent>
                <div class="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stat.value}
                </div>
                <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          )}
        </For>
      </div>

      {/* Placeholder content */}
      <Card>
        <CardHeader>
          <CardTitle class="text-lg">Aktivitas Terkini</CardTitle>
        </CardHeader>
        <CardContent>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Data aktivitas antrean akan ditampilkan di sini.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardIndex;
