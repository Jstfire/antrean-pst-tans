import { Show, For, createSignal, type Component } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { Menu, Bell, Moon, Sun, LogOut, User } from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { useTheme } from '~/components/theme-provider';
import { Badge } from '~/components/ui/badge';
import { cn } from '~/lib/utils';

interface TopbarProps {
  onMenuClick: () => void;
}

const Topbar: Component<TopbarProps> = (props) => {
  const auth = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = createSignal(false);
  const [notificationCount] = createSignal(0);

  const breadcrumb = () => {
    const path = location.pathname;
    const segments = path.split('/').filter(Boolean);
    const labels: Record<string, string> = {
      dashboard: 'Dashboard',
      queue: 'Antrean',
      'all-queues': 'Semua Antrean',
      analytics: 'Analisis',
      services: 'Kelola Layanan',
      users: 'Kelola Admin',
      qrcode: 'QR Code',
      'wa-bot': 'Sambungkan API WA BOT',
    };
    return segments.map((seg) => labels[seg] || seg);
  };

  const handleLogout = async () => {
    await auth.logout();
    window.location.href = '/';
  };

  return (
    <header class="sticky top-0 z-30 mx-3 mt-3 flex h-[4.25rem] items-center gap-3 rounded-[1.35rem] border border-white/70 bg-white/70 px-4 text-card-foreground shadow-[0_18px_55px_-38px_rgba(92,44,12,0.75)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055] sm:px-5 lg:mx-4 lg:px-6">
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
      <div class="ml-auto flex items-center gap-2">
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
        <button aria-label="Notifikasi" class="relative rounded-md p-2 hover:bg-muted">
          <Bell size={20} class="text-muted-foreground" />
          <Show when={notificationCount() > 0}>
            <Badge
              variant="destructive"
              class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs"
            >
              {notificationCount()}
            </Badge>
          </Show>
        </button>

        {/* User dropdown */}
        <div class="relative">
          <button
            class="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-muted"
            onClick={() => setUserMenuOpen(!userMenuOpen())}
          >
            <div class="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE7D6] dark:bg-[#4A2D1A]">
              <User size={16} class="text-[#C96B2C] dark:text-[#F6B98B]" />
            </div>
            <div class="hidden min-w-24 text-left sm:block">
              <Show
                when={auth.user}
                fallback={
                  <div class="space-y-1">
                    <div class="h-3 w-20 rounded bg-muted" />
                    <div class="h-2 w-12 rounded bg-muted" />
                  </div>
                }
              >
                <p class="text-sm font-medium text-foreground">{auth.user?.name}</p>
                <p class="text-xs text-muted-foreground">{auth.user?.role}</p>
              </Show>
            </div>
          </button>

          {/* Dropdown menu */}
          <Show when={userMenuOpen()}>
            <div
              role="menu"
              class="absolute right-0 top-full mt-1 w-48 rounded-md border border-input bg-card text-card-foreground py-1 shadow-lg"
              onClick={() => setUserMenuOpen(false)}
            >
              <div class="border-b border-input px-4 py-2 sm:hidden">
                <Show
                  when={auth.user}
                  fallback={
                    <div class="space-y-1">
                      <div class="h-3 w-24 rounded bg-muted" />
                      <div class="h-2 w-14 rounded bg-muted" />
                    </div>
                  }
                >
                  <p class="text-sm font-medium text-foreground">{auth.user?.name}</p>
                  <p class="text-xs text-muted-foreground">{auth.user?.role}</p>
                </Show>
              </div>
              <button
                type="button"
                role="menuitem"
                class="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-muted dark:text-red-400"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </Show>
        </div>
      </div>
    </header>
  );
};

export { Topbar };
