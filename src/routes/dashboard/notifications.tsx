import { createSignal, createResource, Show, For, onCleanup, type Component } from 'solid-js';
import { Card, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { getNotifications, markAsRead, markAllAsRead } from '~/server/api/notifications';
import { getAuthenticatedUser } from '~/server/api/auth';
import { Bell, CheckCheck, Check, Info, AlertTriangle, Users, Clock } from 'lucide-solid';
import { format } from 'date-fns';

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

function getNotificationIcon(type: string) {
  switch (type) {
    case 'queue':
      return <Clock class="h-5 w-5 text-blue-500" />;
    case 'user':
      return <Users class="h-5 w-5 text-purple-500" />;
    case 'warning':
      return <AlertTriangle class="h-5 w-5 text-amber-500" />;
    case 'info':
      return <Info class="h-5 w-5 text-cyan-500" />;
    default:
      return <Bell class="h-5 w-5 text-gray-500" />;
  }
}

const NotificationsPage: Component = () => {
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [currentUserId, setCurrentUserId] = createSignal<string>('');

  const [user] = createResource(async () => {
    const u = await getAuthenticatedUser();
    if (u) {
      setCurrentUserId(u.id);
    }
    return u;
  });

  const [notificationsData, { refetch }] = createResource(
    () => currentUserId(),
    async (userId) => {
      if (!userId) return [];
      const result = await getNotifications(userId);
      if (result.success) {
        return result.data.data;
      }
      return [];
    }
  );

  // Auto-refresh every 30 seconds
  const interval = setInterval(() => {
    if (currentUserId()) {
      void refetch();
    }
  }, 30000);

  onCleanup(() => {
    clearInterval(interval);
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    const result = await markAsRead(notificationId);
    if (result.success) {
      void refetch();
    } else {
      showToast('Gagal menandai notifikasi', 'error');
    }
  };

  const handleMarkAllAsRead = async () => {
    const userId = currentUserId();
    if (!userId) return;

    const result = await markAllAsRead(userId);
    if (result.success) {
      showToast(`${result.data.count} notifikasi ditandai sudah dibaca`, 'success');
      void refetch();
    } else {
      showToast('Gagal menandai semua notifikasi', 'error');
    }
  };

  const unreadCount = () => {
    const data = notificationsData();
    if (!data) return 0;
    return data.filter((n) => !n.isRead).length;
  };

  return (
    <div class="space-y-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Notifikasi
          </h2>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {unreadCount() > 0
              ? `${unreadCount()} notifikasi belum dibaca`
              : 'Semua notifikasi sudah dibaca'}
          </p>
        </div>
        <Show when={unreadCount() > 0}>
          <Button variant="outline" onClick={handleMarkAllAsRead}>
            <CheckCheck class="mr-2 h-4 w-4" />
            Tandai Semua Dibaca
          </Button>
        </Show>
      </div>

      <Show
        when={!notificationsData.loading}
        fallback={
          <div class="space-y-3">
            <For each={Array.from({ length: 5 })}>
              {() => (
                <div class="h-20 animate-pulse rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800" />
              )}
            </For>
          </div>
        }
      >
        <Show
          when={(notificationsData() ?? []).length > 0}
          fallback={
            <Card>
              <CardContent class="flex flex-col items-center justify-center py-12">
                <Bell class="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
                <p class="text-gray-500 dark:text-gray-400">Belum ada notifikasi</p>
              </CardContent>
            </Card>
          }
        >
          <div class="space-y-3">
            <For each={notificationsData() ?? []}>
              {(notification) => (
                <div
                  class={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${
                    notification.isRead
                      ? 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                      : 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
                  }`}
                >
                  <div class="mt-0.5 flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <h4
                          class={`text-sm font-medium ${
                            notification.isRead
                              ? 'text-gray-700 dark:text-gray-300'
                              : 'text-gray-900 dark:text-gray-100'
                          }`}
                        >
                          {notification.title}
                          <Show when={!notification.isRead}>
                            <Badge class="ml-2 border-transparent bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">
                              Baru
                            </Badge>
                          </Show>
                        </h4>
                        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {notification.message}
                        </p>
                      </div>
                      <Show when={!notification.isRead}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead(notification.id)}
                          aria-label="Tandai sudah dibaca"
                          title="Tandai sudah dibaca"
                        >
                          <Check class="h-4 w-4" />
                        </Button>
                      </Show>
                    </div>
                    <p class="mt-2 text-xs text-gray-400 dark:text-gray-500">
                      {format(new Date(notification.createdAt), 'dd/MM/yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>
      </Show>

      {/* Toast Notification */}
      <Show when={toast()}>
        {(t) => (
          <div
            class={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
              t().type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {t().message}
          </div>
        )}
      </Show>
    </div>
  );
};

export default NotificationsPage;
