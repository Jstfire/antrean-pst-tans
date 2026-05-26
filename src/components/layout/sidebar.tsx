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
  Bell,
} from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { cn } from '~/lib/utils';
import { ORG_NAME, APP_SHORT, APP_SUBTITLE } from '~/lib/constants';

interface NavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: Component<{ size?: number; class?: string }>;
  superadminOnly?: boolean;
  analyticOnly?: boolean;
  group: 'utama' | 'analitik' | 'admin' | 'integrasi';
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'utama' },
  { href: '/dashboard/antrean', label: 'Antrean Aktif', shortLabel: 'Antrean', icon: ListOrdered, group: 'utama' },
  { href: '/dashboard/semua-antrean', label: 'Semua Antrean', icon: List, group: 'utama' },
  { href: '/dashboard/kode-qr', label: 'QR Code', icon: QrCode, group: 'utama' },
  { href: '/dashboard/analisis', label: 'Analisis', icon: BarChart3, analyticOnly: true, group: 'analitik' },
  { href: '/dashboard/kinerja-petugas', label: 'Kinerja Petugas', shortLabel: 'Kinerja', icon: Award, analyticOnly: true, group: 'analitik' },
  { href: '/dashboard/admin', label: 'Admin', icon: Users, superadminOnly: true, group: 'admin' },
  { href: '/dashboard/ubah-role', label: 'Ubah Role', icon: Users, superadminOnly: true, group: 'admin' },
  { href: '/dashboard/layanan', label: 'Layanan', icon: Settings, superadminOnly: true, group: 'admin' },
  { href: '/dashboard/video', label: 'Video Display', shortLabel: 'Video', icon: Video, superadminOnly: true, group: 'integrasi' },
  { href: '/dashboard/wa-bot', label: 'API WA Bot', shortLabel: 'WA Bot', icon: Bot, superadminOnly: true, group: 'integrasi' },
  { href: '/dashboard/pengaturan-skd', label: 'Konfigurasi SKD', shortLabel: 'SKD', icon: Bell, superadminOnly: true, group: 'admin' },
];

const navGroups: Array<{ key: NavItem['group']; label: string }> = [
  { key: 'utama', label: 'Operasional' },
  { key: 'analitik', label: 'Analitik' },
  { key: 'admin', label: 'Master Data' },
  { key: 'integrasi', label: 'Media & Integrasi' },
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
      const role = auth.user?.role;
      if (item.superadminOnly && role !== 'SUPERADMIN') {
        return false;
      }
      if (item.analyticOnly && role !== 'SUPERADMIN' && role !== 'VIEWER') {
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
          'fixed inset-y-0 left-0 z-50 flex w-[min(18rem,calc(100vw-2rem))] flex-col overflow-hidden border-r border-[#EED5C2] bg-[linear-gradient(180deg,rgba(255,252,248,0.98),rgba(255,243,232,0.96))] text-card-foreground shadow-[18px_0_54px_-42px_rgba(92,44,12,0.82)] backdrop-blur-xl transition-transform duration-300 dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(37,22,14,0.98),rgba(18,12,9,0.97))] lg:static lg:w-[18rem] lg:translate-x-0',
          props.open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div class="border-b border-[#EED5C2]/35 px-4 py-4 text-center dark:border-white/5 lg:px-5">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="mx-auto h-auto w-full max-w-[7.75rem] object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="mx-auto hidden h-auto w-full max-w-[7.75rem] object-contain dark:block" />
              <p class="mt-2 text-sm font-semibold leading-5 text-[#3C2517] dark:text-[#FFF1E6]">Sistem Antrean PST</p>
              <p class="mt-0.5 text-xs leading-4 text-[#7A5C49] dark:text-[#D9B79E]">Pelayanan Statistik Terpadu</p>
              <p class="text-xs leading-4 text-[#8A6A55] dark:text-[#BFA28A]">BPS Kabupaten Buton Selatan</p>
              <p class="sr-only">{APP_SHORT} — {APP_SUBTITLE} — {ORG_NAME}</p>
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
        <nav class="flex-1 space-y-5 overflow-y-auto px-3 py-4 lg:px-4" aria-label="Navigasi dashboard">
          <For each={navGroups}>
            {(group) => {
              const items = () => filteredItems().filter((item) => item.group === group.key);
              return (
                <Show when={items().length > 0}>
                  <div>
                    <p class="px-1 pb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0806A] dark:text-[#B08E78]">{group.label}</p>
                    <div class="space-y-1">
                      <For each={items()}>
                        {(item) => {
                          const active = () => isActive(item.href);
                          return (
                            <A
                              href={item.href}
                              end={item.href === '/dashboard'}
                              class={cn(
                                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors',
                                active()
                                  ? 'bg-gradient-to-r from-[#FDE8D6] to-[#FFF3E8] text-[#8E3B12] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:from-[#3B2417] dark:to-[#472B19] dark:text-[#F4C79F] dark:shadow-none'
                                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                              )}
                              onClick={() => props.onClose()}
                            >
                              <div
                                class={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                                  active()
                                    ? 'border-[#F2C9A2] bg-white/85 text-[#B25B28] dark:border-white/12 dark:bg-white/[0.08] dark:text-[#F2C99D]'
                                    : 'border-transparent bg-muted/60 text-muted-foreground'
                                )}
                              >
                                <item.icon size={18} />
                              </div>
                              <span>{item.shortLabel ?? item.label}</span>
                            </A>
                          );
                        }}
                      </For>
                    </div>
                  </div>
                </Show>
              );
            }}
          </For>
        </nav>

        {/* Footer */}
        <div class="border-t border-white/65 px-4 py-3 text-xs dark:border-white/10 lg:px-5">
          <div class="rounded-xl border border-[#EED5C2] bg-white/55 px-3 py-2 text-[#7B563F] dark:border-white/10 dark:bg-white/[0.045] dark:text-[#D6B99E]">
            <p class="font-semibold leading-4">{ORG_NAME}</p>
            <p class="mt-0.5 text-xs leading-4 opacity-75">PST Live Dashboard</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export { Sidebar };
