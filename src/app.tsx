import { MetaProvider } from '@solidjs/meta';
import { Router } from '@solidjs/router';
import { FileRoutes } from '@solidjs/start/router';
import { Suspense } from 'solid-js';
import { AuthProvider } from '~/lib/auth-context';
import { ThemeProvider } from '~/components/theme-provider';
import './app.css';

export default function App() {
  return (
    <Router root={(props) => (
      <MetaProvider>
        <ThemeProvider>
          <AuthProvider>
            <Suspense fallback={<div class="min-h-screen bg-background text-foreground" aria-label="Memuat halaman" />}>{props.children}</Suspense>
          </AuthProvider>
        </ThemeProvider>
      </MetaProvider>
    )}>
      <FileRoutes />
    </Router>
  );
}
