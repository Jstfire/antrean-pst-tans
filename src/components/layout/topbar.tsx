import { Show, For, createSignal, createEffect, onCleanup, type Component } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { Menu, Bell, Moon, Sun, LogOut, User, ChevronDown } from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { useTheme } from '~/components/theme-provider';
import { Badge } from '~/components/ui/badge';
import { cn } from '~/lib/utils';
import { getEmployeeInfoByUsername, type EmployeeInfo } from '~/server/api/users';
import { getNotifications, markAllAsRead, markAsRead, type NotificationRow } from '~/server/api/notifications';

interface TopbarProps {
  onMenuClick: () => void;
}

const Topbar: Component<TopbarProps> = (props) => {
  const auth = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const [userMenuOpen, setUserMenuOpen] = createSignal(false);
  const [notificationMenuOpen, setNotificationMenuOpen] = createSignal(false);
  const [notificationHistoryOpen, setNotificationHistoryOpen] = createSignal(false);
  const [notifications, setNotifications] = createSignal<NotificationRow[]>([]);
  const [notificationsHash, setNotificationsHash] = createSignal<string | undefined>();
  const [employeeInfo, setEmployeeInfo] = createSignal<EmployeeInfo | null>(null);

  createEffect(() => {
    const username = auth.user?.username;
    if (!username) {
      setEmployeeInfo(null);
      return;
    }
    void getEmployeeInfoByUsername(username).then((result) => {
      setEmployeeInfo(result.success ? result.data : null);
    });
  });

  const loadNotifications = async () => {
    const userId = auth.user?.id;
    if (!userId) {
      setNotifications([]);
      setNotificationsHash(undefined);
      return;
    }
    const result = await getNotifications(userId, notificationsHash());
    if (!result.success) return;
    setNotificationsHash(result.data.hash);
    if (result.data.hasChanges) setNotifications(result.data.data);
  };

  createEffect(() => {
    if (!auth.user?.id) return;
    void loadNotifications();
    const interval = window.setInterval(() => void loadNotifications(), 15000);
    onCleanup(() => window.clearInterval(interval));
  });

  const unreadNotifications = () => notifications().filter((item) => !item.isRead);
  const unreadNotificationCount = () => unreadNotifications().length;

  const breadcrumb = () => {
    const path = location.pathname;
    const segments = path.split('/').filter(Boolean);
    const labels: Record<string, string> = {
      dashboard: 'Dashboard',
      antrean: 'Antrean',
      queue: 'Antrean',
      'semua-antrean': 'Semua Antrean',
      'all-queues': 'Semua Antrean',
      analisis: 'Analisis',
      analytics: 'Analisis',
      layanan: 'Layanan',
      services: 'Layanan',
      admin: 'Admin',
      'kelola-akses': 'Kelola Akses',
      users: 'Admin',
      'kode-qr': 'QR Code',
      qrcode: 'QR Code',
      notifikasi: 'Notifikasi',
      notifications: 'Notifikasi',
      video: 'Video',
      videos: 'Video',
      'kinerja-petugas': 'Kinerja Petugas',
      'staff-performance': 'Kinerja Petugas',
      'ui-showcase': 'UI Showcase',
      'wa-bot': 'API WA Bot',
      'pengaturan-skd': 'Pengaturan SKD',
      'skd-settings': 'Pengaturan SKD',
    };
    return segments.map((seg) => labels[seg] || seg);
  };

  const handleLogout = async () => {
    await auth.logout();
    window.location.href = '/';
  };

  const displayName = () => employeeInfo()?.name ?? auth.user?.name ?? auth.user?.username ?? 'Petugas';
  const displaySubtitle = () => employeeInfo()?.position ?? auth.user?.role ?? 'Petugas PST';
  const displayRole = () => auth.user?.role ?? 'Petugas';
  const notificationHref = (type: string) => {
    if (type.startsWith('QUEUE_')) return '/dashboard/antrean';
    if (type === 'SERVICE_RATED') return '/dashboard/kinerja-petugas';
    if (type.startsWith('SKD_')) return '/dashboard/pengaturan-skd';
    return '/dashboard/notifikasi';
  };
  const markNotificationReadLocal = (notificationId: string) => {
    setNotifications((current) => current.map((item) => (
      item.id === notificationId ? { ...item, isRead: true, updatedAt: new Date().toISOString() } : item
    )));
    setNotificationsHash(undefined);
  };

  const openNotification = async (item: NotificationRow) => {
    setNotificationMenuOpen(false);
    markNotificationReadLocal(item.id);
    await markAsRead(item.id);
    window.location.href = notificationHref(item.type);
  };

  const handleMarkAllAsRead = async () => {
    const userId = auth.user?.id;
    if (!userId) return;
    const previous = notifications();
    setNotifications(previous.map((item) => ({ ...item, isRead: true, updatedAt: new Date().toISOString() })));
    setNotificationsHash(undefined);
    const result = await markAllAsRead(userId);
    if (!result.success) {
      setNotifications(previous);
      return;
    }
    void loadNotifications();
  };

  return (
    <header class="sticky top-0 z-30 mx-2 mt-2 flex h-[4rem] items-center gap-2 rounded-[1.2rem] border border-white/70 bg-white/70 px-2.5 text-card-foreground shadow-[0_18px_55px_-38px_rgba(92,44,12,0.75)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055] sm:mx-3 sm:mt-3 sm:h-[4.25rem] sm:gap-3 sm:px-5 lg:mx-4 lg:px-6">
      {/* Mobile menu button */}
      <button
        aria-label="Menu Utama"
        class="rounded-md p-2 hover:bg-muted lg:hidden"
        onClick={() => props.onMenuClick()}
      >
        <Menu size={20} class="text-muted-foreground" />
      </button>

      {/* Breadcrumb */}
      <div class="flex items-center gap-3">
        <nav class="hidden items-center gap-1 text-sm sm:flex">
          <For each={breadcrumb()}>
            {(item, index) => (
              <>
                <Show when={index() > 0}>
                  <span class="text-muted-foreground/50">/</span>
                </Show>
                <span
                  class={cn(
                    index() === breadcrumb().length - 1
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  {item}
                </span>
              </>
            )}
          </For>
        </nav>
      </div>

      {/* Right side */}
      <div class="ml-auto flex items-center gap-1.5 sm:gap-2">
        {/* Theme toggle */}
        <button
          class="rounded-md border border-transparent p-2 text-muted-foreground transition-[background-color,color,border-color] hover:border-input/80 hover:bg-muted/70 hover:text-foreground"
          onClick={toggleTheme}
          title={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          <Show when={theme() === 'dark'} fallback={<Moon size={18} class="text-[#7A6251] dark:text-[#D4B39A]" />}>
            <Sun size={18} class="text-[#D38A35] dark:text-[#F0B46D]" />
          </Show>
        </button>

        {/* Notifications */}
        <div class="relative">
          <button
            type="button"
            aria-label="Notifikasi"
            aria-haspopup="menu"
            aria-expanded={notificationMenuOpen()}
            class="relative rounded-md border border-transparent p-2 text-muted-foreground transition-[background-color,color,border-color] hover:border-input/80 hover:bg-muted/70 hover:text-foreground touch-manipulation"
            onClick={() => {
              setNotificationMenuOpen(!notificationMenuOpen());
              setNotificationHistoryOpen(false);
              setUserMenuOpen(false);
            }}
          >
            <Bell size={20} class="text-muted-foreground" />
            <Show when={unreadNotificationCount() > 0}>
              <Badge
                variant="destructive"
                class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs"
              >
                {unreadNotificationCount()}
              </Badge>
            </Show>
          </button>

          <Show when={notificationMenuOpen()}>
            <div
              role="menu"
              class="absolute right-0 top-full z-40 mt-2 w-[calc(100vw-1.5rem)] max-w-[18rem] rounded-xl border border-[#EED5C2] bg-[#FFFCF8] text-[#3C2517] shadow-[0_22px_60px_-30px_rgba(36,24,16,0.7)] backdrop-blur-xl dark:border-white/10 dark:bg-[#24160F] dark:text-[#FFF1E6]"
            >
              <div class="border-b border-[#EED5C2] px-4 py-3 dark:border-white/10">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold">{notificationHistoryOpen() ? 'Riwayat Notifikasi' : 'Notifikasi'}</p>
                    <p class="text-xs text-[#7A5C49] dark:text-[#D9B79E]">
                      {notificationHistoryOpen() ? 'Semua notifikasi yang pernah masuk' : 'Pembaruan sistem dan antrean'}
                    </p>
                  </div>
                  <Show when={notificationHistoryOpen()}>
                    <button
                      type="button"
                      class="rounded-lg px-2 py-1 text-xs font-semibold text-[#9A4E1E] transition-colors hover:bg-[#FFF4EA] dark:text-[#F6C39C] dark:hover:bg-white/[0.07]"
                      onClick={() => setNotificationHistoryOpen(false)}
                    >
                      Kembali
                    </button>
                  </Show>
                </div>
              </div>
              <Show
                when={(notificationHistoryOpen() ? notifications() : unreadNotifications()).length > 0}
                fallback={
                  <div class="px-4 py-6 text-center">
                    <div class="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#FFF4EA] text-[#C96B2C] dark:bg-white/[0.08] dark:text-[#F6C39C]">
                      <Bell size={18} />
                    </div>
                    <p class="text-sm font-medium text-[#3C2517] dark:text-[#FFF1E6]">
                      {notificationHistoryOpen() ? 'Belum ada riwayat notifikasi' : 'Tidak ada notifikasi belum dibaca'}
                    </p>
                    <p class="mt-1 text-xs leading-5 text-[#7A5C49] dark:text-[#D9B79E]">
                      {notificationHistoryOpen() ? 'Riwayat akan muncul setelah notifikasi pertama masuk.' : 'Notifikasi baru akan muncul di sini.'}
                    </p>
                    <button
                      type="button"
                      class="mt-4 w-full rounded-lg border border-[#EED5C2] px-3 py-2 text-sm font-medium text-[#5C3D2A] transition-colors hover:bg-[#FFF4EA] dark:border-white/10 dark:text-[#D9B79E] dark:hover:bg-white/[0.07]"
                      onClick={() => setNotificationHistoryOpen(!notificationHistoryOpen())}
                    >
                      {notificationHistoryOpen() ? 'Lihat notifikasi belum dibaca' : 'Riwayat notifikasi'}
                    </button>
                  </div>
                }
              >
                <div class="max-h-80 overflow-y-auto py-2">
                  <For each={(notificationHistoryOpen() ? notifications() : unreadNotifications()).slice(0, notificationHistoryOpen() ? 50 : 10)}>
                    {(item) => (
                      <a
                        href={notificationHref(item.type)}
                        role="menuitem"
                        class="mx-2 block w-[calc(100%-1rem)] rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#FFF4EA] focus:outline-none focus:ring-2 focus:ring-[#C96B2C]/30 dark:hover:bg-white/[0.07] dark:focus:ring-[#F6C39C]/30 touch-manipulation"
                        onClick={(event) => {
                          event.preventDefault();
                          void openNotification(item);
                        }}
                      >
                        <div class="flex items-start gap-2">
                          <span class={cn('mt-1 h-2 w-2 shrink-0 rounded-full', item.isRead ? 'bg-[#D9B79E]' : 'bg-[#C96B2C] dark:bg-[#F6C39C]')} />
                          <div class="min-w-0">
                            <p class="font-semibold text-[#3C2517] dark:text-[#FFF1E6]">{item.title}</p>
                            <p class="mt-0.5 line-clamp-2 text-xs leading-5 text-[#7A5C49] dark:text-[#D9B79E]">{item.message}</p>
                            <p class="mt-1 text-[0.68rem] uppercase tracking-[0.08em] text-[#9A785F] dark:text-[#CFAE94]">
                              {new Date(item.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                            </p>
                          </div>
                        </div>
                      </a>
                    )}
                  </For>
                </div>
                <div class="border-t border-[#EED5C2] px-3 py-2 dark:border-white/10">
                  <button
                    type="button"
                    class="w-full rounded-lg px-3 py-2 text-sm font-medium text-[#5C3D2A] transition-colors hover:bg-[#FFF4EA] dark:text-[#D9B79E] dark:hover:bg-white/[0.07]"
                    onClick={() => setNotificationHistoryOpen(!notificationHistoryOpen())}
                  >
                    {notificationHistoryOpen() ? 'Lihat notifikasi belum dibaca' : 'Riwayat notifikasi'}
                  </button>
                  <Show when={unreadNotificationCount() > 0 && !notificationHistoryOpen()}>
                    <button
                      type="button"
                      class="w-full rounded-lg px-3 py-2 text-sm font-medium text-[#9A4E1E] transition-colors hover:bg-[#FFF4EA] dark:text-[#F6C39C] dark:hover:bg-white/[0.07]"
                      onClick={() => void handleMarkAllAsRead()}
                    >
                      Tandai semua sudah dibaca
                    </button>
                  </Show>
                </div>
              </Show>
            </div>
          </Show>
        </div>

        {/* User dropdown */}
        <div class="relative">
          <button
            class="flex items-center gap-2 rounded-[1rem] border border-white/70 bg-white/72 px-2.5 py-2 text-left shadow-[0_10px_32px_-28px_rgba(92,44,12,0.65)] backdrop-blur transition-colors hover:border-[#E5CBB5] hover:bg-[#FFF5ED] dark:border-white/10 dark:bg-white/[0.045] dark:hover:bg-white/[0.08] sm:px-3"
            onClick={() => {
              setUserMenuOpen(!userMenuOpen());
              setNotificationMenuOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={userMenuOpen()}
          >
            <div class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F79039] via-[#C96B2C] to-[#9A0501] text-white shadow-[0_14px_28px_-20px_rgba(154,5,1,0.9)]">
              <User size={16} />
            </div>
            <div class="hidden min-w-24 text-left sm:block">
              <p class="text-sm font-semibold text-foreground leading-tight">{displayName()}</p>
              <p class="text-xs text-muted-foreground leading-tight">{displaySubtitle()}</p>
            </div>
            <ChevronDown size={16} class="ml-1 hidden text-muted-foreground sm:block" />
          </button>

          {/* Dropdown menu */}
          <Show when={userMenuOpen()}>
          <div
            role="menu"
            class="absolute right-0 top-full z-40 mt-2 w-[calc(100vw-1.5rem)] max-w-[19.5rem] rounded-xl border border-[#EED5C2] bg-[#FFFCF8] text-[#3C2517] shadow-[0_22px_60px_-30px_rgba(36,24,16,0.7)] backdrop-blur-xl dark:border-white/10 dark:bg-[#24160F] dark:text-[#FFF1E6]"
          >
              <div class="border-b border-[#EED5C2] px-4 py-3 dark:border-white/10">
                <p class="text-sm font-semibold">{displayName()}</p>
                <p class="text-xs text-[#7A5C49] dark:text-[#D9B79E]">{auth.user?.username ?? displayName() ?? ''}</p>
              </div>
              <div class="space-y-3 px-4 py-3 text-sm text-[#5C3D2A] dark:text-[#D9B79E]">
                <div class="flex items-center justify-between gap-3">
                  <span class="text-xs font-medium uppercase tracking-[0.08em]">Nama Pegawai</span>
                  <span class="max-w-[11rem] truncate text-right text-[#3C2517] dark:text-[#FFF1E6]">{displayName()}</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span class="text-xs font-medium uppercase tracking-[0.08em]">Jabatan</span>
                  <span class="max-w-[11rem] truncate text-right text-[#3C2517] dark:text-[#FFF1E6]">{displaySubtitle()}</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span class="text-xs font-medium uppercase tracking-[0.08em]">Role</span>
                  <span class="rounded-md bg-[#FDE8D6] px-2 py-0.5 text-xs font-semibold text-[#9A4E1E] dark:bg-white/[0.08] dark:text-[#F6C39C]">{displayRole()}</span>
                </div>
              </div>
              <div class="border-t border-[#EED5C2] px-4 py-2 dark:border-white/10">
                <button
                  type="button"
                  role="menuitem"
                  class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          </Show>
        </div>
      </div>
    </header>
  );
};

export { Topbar };
