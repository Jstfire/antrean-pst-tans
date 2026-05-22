import { createSignal, type ParentComponent } from 'solid-js';
import { Sidebar } from '~/components/layout/sidebar';
import { Topbar } from '~/components/layout/topbar';
import { ThemeProvider } from '~/components/theme-provider';

const DashboardLayout: ParentComponent = (props) => {
  const [sidebarOpen, setSidebarOpen] = createSignal(false);

  return (
    <ThemeProvider>
      <a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:top-2 focus:left-2">
        Lewati ke konten utama
      </a>
      <div class="flex h-screen overflow-hidden bg-[radial-gradient(circle_at_14%_8%,rgba(247,144,57,0.16),transparent_30rem),linear-gradient(135deg,#FFF8F1_0%,#F7EFE7_48%,#F0DDCA_100%)] text-foreground dark:bg-[radial-gradient(circle_at_14%_8%,rgba(247,144,57,0.14),transparent_30rem),linear-gradient(135deg,#110D0A_0%,#17120F_50%,#26160E_100%)]">
        <div class="pointer-events-none fixed -right-20 top-20 h-80 w-80 rounded-full bg-[#F79039]/14 blur-3xl" />
        {/* Sidebar */}
        <Sidebar open={sidebarOpen()} onClose={() => setSidebarOpen(false)} />

        {/* Main area */}
        <div class="relative flex flex-1 flex-col overflow-hidden">
          {/* Topbar */}
          <Topbar onMenuClick={() => setSidebarOpen(true)} />

          {/* Content */}
          <main id="main-content" class="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
            {props.children}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
};

export { DashboardLayout };
