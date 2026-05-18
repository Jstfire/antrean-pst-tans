import { A, useLocation } from '@solidjs/router';
import { createSignal, Show, For, type Component } from 'solid-js';
import {
  LayoutDashboard,
  ListOrdered,
  List,
  BarChart3,
  Settings,
  Users,
  QrCode,
  X,
} from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { cn } from '~/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: Component<{ size?: number; class?: string }>;
  superadminOnly?: boolean;
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/queue', label: 'Antrean', icon: ListOrdered },
  { href: '/dashboard/all-queues', label: 'Semua Antrean', icon: List },
  { href: '/dashboard/analytics', label: 'Analitik', icon: BarChart3 },
  { href: '/dashboard/services', label: 'Layanan', icon: Settings, superadminOnly: true },
  { href: '/dashboard/users', label: 'Pengguna', icon: Users, superadminOnly: true },
  { href: '/dashboard/qrcode', label: 'QR Code', icon: QrCode },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const Sidebar: Component<SidebarProps> = (props) => {
  const auth = useAuth();
  const location = useLocation();

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(href);
  };

  const filteredItems = () =>
    navItems.filter((item) => {
      if (item.superadminOnly && auth.user?.role !== 'SUPERADMIN') {
        return false;
      }
      return true;
    });

  return (
    <>
      {/* Mobile overlay */}
      <Show when={props.open}>
        <div
          class="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => props.onClose()}
        />
      </Show>

      {/* Sidebar */}
      <aside
        class={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 dark:border-gray-700 dark:bg-gray-900 lg:static lg:translate-x-0',
          props.open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div class="flex h-16 items-center justify-between border-b border-gray-200 px-6 dark:border-gray-700">
          <h1 class="text-xl font-bold text-blue-600 dark:text-blue-400">
            Antrean PST
          </h1>
          <button
            class="rounded-md p-1 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
            onClick={() => props.onClose()}
          >
            <X size={20} class="text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Navigation */}
        <nav class="flex-1 space-y-1 overflow-y-auto p-4">
          <For each={filteredItems()}>
            {(item) => (
              <A
                href={item.href}
                end={item.href === '/dashboard'}
                class={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                )}
                onClick={() => props.onClose()}
              >
                <item.icon size={20} class="shrink-0" />
                <span>{item.label}</span>
              </A>
            )}
          </For>
        </nav>

        {/* Footer */}
        <div class="border-t border-gray-200 p-4 dark:border-gray-700">
          <p class="text-xs text-gray-500 dark:text-gray-400">
            BPS Buton Selatan
          </p>
        </div>
      </aside>
    </>
  );
};

export { Sidebar };
