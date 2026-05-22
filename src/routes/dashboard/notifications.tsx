import { createSignal, Show, For, onCleanup, onMount, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Card, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { getNotifications, markAsRead, markAllAsRead } from '~/server/api/notifications';
import { useAuth } from '~/lib/auth-context';
import { Bell, CheckCheck, Check, Info, AlertTriangle, Users, Clock } from 'lucide-solid';
import { format } from 'date-fns';
import { APP_SHORT } from '~/lib/constants';

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  userId: string | null;
  createdAt: string;
  updatedAt: string;
}

function getNotificationIcon(type: string) {
  switch (type) {
    case 'queue':
      return <Clock class="h-5 w-5 text-orange-500" />;
    case 'user':
      return <Users class="h-5 w-5 text-purple-500" />;
    case 'warning':
      return <AlertTriangle class="h-5 w-5 text-amber-500" />;
    case 'info':
      return <Info class="h-5 w-5 text-cyan-500" />;
    default:
      return <Bell class="h-5 w-5 text-muted-foreground" />;
  }
}

const NotificationsPage: Component = () => {
  const auth = useAuth();
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [notificationsData, setNotificationsData] = createSignal<NotificationRow[]>([]);
  const [loading, setLoading] = createSignal(true);

  const currentUserId = () => auth.user?.id ?? '';

  const loadNotifications = async () => {
    const userId = currentUserId();
    if (!userId) {
      setNotificationsData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await getNotifications(userId);
    setNotificationsData(result.success ? result.data.data : []);
    setLoading(false);
  };

  onMount(() => {
    void loadNotifications();
  });


  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    const result = await markAsRead(notificationId);
    if (result.success) {
      void loadNotifications();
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
      void loadNotifications();
    } else {
      showToast('Gagal menandai semua notifikasi', 'error');
    }
  };

  const unreadCount = () => notificationsData().filter((n) => !n.isRead).length;

  return (
    <>
      <Title>Notifikasi - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="space-y-5">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-foreground">Notifikasi</h2>
          <p class="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
            {unreadCount() > 0 ? `${unreadCount()} notifikasi belum dibaca` : 'Semua notifikasi sudah dibaca'}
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
        when={!loading()}
        fallback={
          <div class="space-y-3">
            <For each={Array.from({ length: 5 })}>
              {() => <div class="h-20 animate-pulse rounded-md border border-input bg-muted" />}
            </For>
          </div>
        }
      >
        <Show
          when={notificationsData().length > 0}
          fallback={
            <Card class="rounded-md border border-input/80 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
              <CardContent class="flex flex-col items-center justify-center py-8 sm:py-10">
                <Bell class="mb-3 h-11 w-11 text-muted-foreground/40 dark:text-muted-foreground/50" />
                <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">Belum ada notifikasi</p>
              </CardContent>
            </Card>
          }
        >
          <div class="space-y-3">
            <For each={notificationsData()}>
              {(notification) => (
                <div class={`flex items-start gap-4 rounded-md border p-4 transition-colors ${notification.isRead ? 'border-input bg-card text-card-foreground' : 'border-orange-200 bg-orange-50 dark:border-orange-900/40 dark:bg-orange-950/20'}`}>
                  <div class="mt-0.5 flex-shrink-0">{getNotificationIcon(notification.type)}</div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <h4 class={`text-sm font-medium ${notification.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {notification.title}
                          <Show when={!notification.isRead}>
                            <Badge class="ml-2 border-transparent bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">Baru</Badge>
                          </Show>
                        </h4>
                        <p class="mt-1 text-sm text-muted-foreground">{notification.message}</p>
                      </div>
                      <Show when={!notification.isRead}>
                        <Button variant="ghost" size="sm" onClick={() => handleMarkAsRead(notification.id)} aria-label="Tandai sudah dibaca" title="Tandai sudah dibaca">
                          <Check class="h-4 w-4" />
                        </Button>
                      </Show>
                    </div>
                    <p class="mt-2 text-[0.75rem] text-muted-foreground/80">{format(new Date(notification.createdAt), 'dd/MM/yyyy HH:mm')}</p>
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>
      </Show>

      <Show when={toast()}>
        {(t) => (
          <div role="alert" class={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-3 text-sm font-medium shadow-lg transition-all ${t().type === 'success' ? 'bg-green-600 text-white dark:bg-green-500' : 'bg-red-600 text-white dark:bg-red-500'}`}>
            {t().message}
          </div>
        )}
      </Show>
      </div>
    </>
  );
};

export default NotificationsPage;
