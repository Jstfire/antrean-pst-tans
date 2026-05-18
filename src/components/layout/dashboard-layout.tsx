import { createSignal, type ParentComponent } from 'solid-js';
import { Sidebar } from '~/components/layout/sidebar';
import { Topbar } from '~/components/layout/topbar';
import { ThemeProvider } from '~/components/theme-provider';

const DashboardLayout: ParentComponent = (props) => {
  const [sidebarOpen, setSidebarOpen] = createSignal(false);

  return (
    <ThemeProvider>
      <div class="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
        {/* Sidebar */}
        <Sidebar open={sidebarOpen()} onClose={() => setSidebarOpen(false)} />

        {/* Main area */}
        <div class="flex flex-1 flex-col overflow-hidden">
          {/* Topbar */}
          <Topbar onMenuClick={() => setSidebarOpen(true)} />

          {/* Content */}
          <main class="flex-1 overflow-y-auto p-4 sm:p-6">
            {props.children}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
};

export { DashboardLayout };
