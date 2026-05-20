import { createSignal, type ParentComponent } from 'solid-js';
import { Sidebar } from '~/components/layout/sidebar';
import { Topbar } from '~/components/layout/topbar';
import { ThemeProvider } from '~/components/theme-provider';

const DashboardLayout: ParentComponent = (props) => {
  const [sidebarOpen, setSidebarOpen] = createSignal(false);

  return (
    <ThemeProvider>
      <div class="flex h-screen overflow-hidden bg-[#F7F1EB] text-foreground dark:bg-[#17120F]">
        {/* Sidebar */}
        <Sidebar open={sidebarOpen()} onClose={() => setSidebarOpen(false)} />

        {/* Main area */}
        <div class="flex flex-1 flex-col overflow-hidden">
          {/* Topbar */}
          <Topbar onMenuClick={() => setSidebarOpen(true)} />

          {/* Content */}
          <main class="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
            {props.children}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
};

export { DashboardLayout };
