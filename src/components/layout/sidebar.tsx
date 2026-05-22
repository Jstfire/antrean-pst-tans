import { A, useLocation } from '@solidjs/router';
import { Show, For, type Component } from 'solid-js';
import {
  LayoutDashboard,
  ListOrdered,
  List,
  BarChart3,
  Settings,
  Users,
  QrCode,
  Bot,
  Video,
  Award,
  X,
} from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { cn } from '~/lib/utils';
import { ORG_NAME, APP_SHORT, APP_SUBTITLE } from '~/lib/constants';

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
  { href: '/dashboard/analytics', label: 'Analisis', icon: BarChart3 },
  { href: '/dashboard/staff-performance', label: 'Kinerja Petugas', icon: Award, superadminOnly: true },
  { href: '/dashboard/users', label: 'Kelola Admin', icon: Users, superadminOnly: true },
  { href: '/dashboard/services', label: 'Kelola Layanan', icon: Settings, superadminOnly: true },
  { href: '/dashboard/videos', label: 'Kelola Video', icon: Video, superadminOnly: true },
  { href: '/dashboard/wa-bot', label: 'Sambungkan API WA BOT', icon: Bot, superadminOnly: true },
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
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          class="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => props.onClose()}
        />
      </Show>

      {/* Sidebar */}
      <aside
        class={cn(
          'fixed inset-y-0 left-0 z-50 m-3 flex w-[18.5rem] flex-col overflow-hidden rounded-[1.6rem] border border-white/70 bg-white/72 text-card-foreground shadow-[0_28px_80px_-54px_rgba(92,44,12,0.85)] backdrop-blur-xl transition-transform duration-300 dark:border-white/10 dark:bg-white/[0.055] lg:static lg:translate-x-0',
          props.open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div class="border-b border-input/90 px-4 py-3.5 lg:px-5">
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1 text-center">
              <img src="/antrean_light.png" alt="Logo Antrean" width="176" height="44" loading="eager" decoding="async" class="mx-auto mb-2 h-11 w-auto object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Antrean" width="176" height="44" loading="eager" decoding="async" class="mx-auto mb-2 hidden h-11 w-auto object-contain dark:block" />
              <h1 class="text-sm font-semibold tracking-[0.01em] text-foreground">{APP_SHORT}</h1>
              <p class="mt-1 text-xs leading-4 text-muted-foreground">{APP_SUBTITLE}</p>
              <p class="text-xs leading-4 text-muted-foreground">{ORG_NAME}</p>
            </div>
            <button
              type="button"
              aria-label="Tutup menu navigasi"
              class="rounded-md p-1 hover:bg-muted lg:hidden"
              onClick={() => props.onClose()}
            >
              <X size={20} class="text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4 lg:px-4" aria-label="Navigasi dashboard">
          <For each={filteredItems()}>
            {(item) => (
              <A
                href={item.href}
                end={item.href === '/dashboard'}
                class={cn(
                  'flex items-center gap-3 rounded-md border border-transparent px-3 py-2.5 text-sm font-medium transition-[background-color,color,border-color]',
                  isActive(item.href)
                    ? 'border-[#E9D1BE] bg-[#FAF1E9] text-[#9A4E1E] dark:border-[#5D3B25] dark:bg-[#2B1D14] dark:text-[#F3BF96]'
                    : 'text-muted-foreground hover:border-input/70 hover:bg-muted/70 hover:text-foreground'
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
        <div class="border-t border-input/90 px-4 py-3 text-xs lg:px-5">
          <p class="text-xs text-muted-foreground">
            {ORG_NAME}
          </p>
        </div>
      </aside>
    </>
  );
};

export { Sidebar };
