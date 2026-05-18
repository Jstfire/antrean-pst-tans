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
      analytics: 'Analitik',
      services: 'Layanan',
      users: 'Pengguna',
      qrcode: 'QR Code',
    };
    return segments.map((seg) => labels[seg] || seg);
  };

  const handleLogout = async () => {
    await auth.logout();
    window.location.href = '/';
  };

  return (
    <header class="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-900 sm:px-6">
      {/* Mobile menu button */}
      <button
        class="rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
        onClick={() => props.onMenuClick()}
      >
        <Menu size={20} class="text-gray-600 dark:text-gray-400" />
      </button>

      {/* Breadcrumb */}
      <nav class="hidden items-center gap-1 text-sm sm:flex">
        <For each={breadcrumb()}>
          {(item, index) => (
            <>
              <Show when={index() > 0}>
                <span class="text-gray-400">/</span>
              </Show>
              <span
                class={cn(
                  index() === breadcrumb().length - 1
                    ? 'font-medium text-gray-900 dark:text-gray-100'
                    : 'text-gray-500 dark:text-gray-400'
                )}
              >
                {item}
              </span>
            </>
          )}
        </For>
      </nav>

      {/* Right side */}
      <div class="ml-auto flex items-center gap-2">
        {/* Theme toggle */}
        <button
          class="rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={toggleTheme}
          title={theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <Show when={theme() === 'dark'} fallback={<Moon size={20} class="text-gray-600" />}>
            <Sun size={20} class="text-yellow-500" />
          </Show>
        </button>

        {/* Notifications */}
        <button class="relative rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
          <Bell size={20} class="text-gray-600 dark:text-gray-400" />
          <Show when={notificationCount() > 0}>
            <Badge
              variant="destructive"
              class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-[10px]"
            >
              {notificationCount()}
            </Badge>
          </Show>
        </button>

        {/* User dropdown */}
        <div class="relative">
          <button
            class="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={() => setUserMenuOpen(!userMenuOpen())}
          >
            <div class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
              <User size={16} class="text-blue-600 dark:text-blue-400" />
            </div>
            <div class="hidden text-left sm:block">
              <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                {auth.user?.name || 'User'}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {auth.user?.role || 'ADMIN'}
              </p>
            </div>
          </button>

          {/* Dropdown menu */}
          <Show when={userMenuOpen()}>
            <div
              class="absolute right-0 top-full mt-1 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800"
              onClick={() => setUserMenuOpen(false)}
            >
              <div class="border-b border-gray-200 px-4 py-2 dark:border-gray-700 sm:hidden">
                <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {auth.user?.name || 'User'}
                </p>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                  {auth.user?.role || 'ADMIN'}
                </p>
              </div>
              <button
                class="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-700"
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
