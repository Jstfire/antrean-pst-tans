import { Title } from '@solidjs/meta';
import { createSignal, Show } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { useAuth } from '~/lib/auth-context';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';

export default function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [username, setUsername] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [error, setError] = createSignal('');
  const [isSubmitting, setIsSubmitting] = createSignal(false);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = await auth.login(username(), password());
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setError(result.error ?? 'Login gagal');
      }
    } catch {
      setError('Terjadi kesalahan jaringan');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Title>Login - Sistem Antrean PST</Title>
      <div class="relative flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 rounded-md p-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700"
          aria-label="Toggle theme"
        >
          <Show
            when={theme() === 'dark'}
            fallback={
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            }
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </Show>
        </button>

        <Card class="w-full max-w-md">
          <CardHeader class="text-center">
            {/* Logo placeholder */}
            <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
              <svg class="h-8 w-8 text-blue-600 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <CardTitle class="text-xl">Sistem Antrean PST</CardTitle>
            <CardDescription class="text-base">BPS Kabupaten Buton Selatan</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} class="space-y-4">
              <Input
                id="username"
                label="Username"
                type="text"
                placeholder="Masukkan username"
                value={username()}
                onInput={(e) => setUsername(e.currentTarget.value)}
                disabled={isSubmitting()}
                required
                autocomplete="username"
              />
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder="Masukkan password"
                value={password()}
                onInput={(e) => setPassword(e.currentTarget.value)}
                disabled={isSubmitting()}
                required
                autocomplete="current-password"
              />

              <Show when={error()}>
                <div class="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
                  {error()}
                </div>
              </Show>

              <Button
                type="submit"
                class="w-full"
                disabled={isSubmitting() || !username() || !password()}
              >
                <Show when={isSubmitting()} fallback="Masuk">
                  <svg class="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Memproses...
                </Show>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
