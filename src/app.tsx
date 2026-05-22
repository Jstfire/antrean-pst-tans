import { MetaProvider } from '@solidjs/meta';
import { Router } from '@solidjs/router';
import { FileRoutes } from '@solidjs/start/router';
import { Suspense, ErrorBoundary } from 'solid-js';
import { AuthProvider } from '~/lib/auth-context';
import { ThemeProvider } from '~/components/theme-provider';
import './app.css';

export default function App() {
  return (
    <Router root={(props) => (
      <MetaProvider>
        <ThemeProvider>
          <AuthProvider>
            <ErrorBoundary fallback={() => (
              <div class="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center text-foreground" role="alert">
                <p class="text-lg font-semibold">Terjadi kesalahan</p>
                <p class="text-sm text-muted-foreground">Silakan muat ulang halaman untuk mencoba kembali.</p>
                <button type="button" class="rounded-md border border-input px-4 py-2 text-sm hover:bg-muted" onClick={() => window.location.reload()}>Muat Ulang</button>
              </div>
            )}>
              <Suspense fallback={<div class="min-h-screen bg-background text-foreground" aria-label="Memuat halaman" />}>{props.children}</Suspense>
            </ErrorBoundary>
          </AuthProvider>
        </ThemeProvider>
      </MetaProvider>
    )}>
      <FileRoutes />
    </Router>
  );
}
