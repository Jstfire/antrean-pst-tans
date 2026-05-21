import { Title, Meta } from '@solidjs/meta';
import { createSignal, Show } from 'solid-js';
import { useAuth } from '~/lib/auth-context';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';

export default function LoginPage() {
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
        window.location.href = '/dashboard';
      } else {
        setError(result.error ?? 'Username atau password salah');
      }
    } catch {
      setError('Terjadi kesalahan saat login');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Title>Login - Sistem Antrean PST</Title>
      <Meta name="description" content="Sistem Manajemen Antrean PST - Login untuk mengakses dashboard admin, kelola layanan, pantau antrean, dan tingkatkan pelayanan publik." />
      <div class="relative flex h-screen w-full items-center justify-center bg-background px-4">
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 z-10 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm hover:bg-muted"
          aria-label="Toggle theme"
        >
          {theme() === 'dark' ? 'Terang' : 'Gelap'}
        </button>

        <div class="w-full max-w-[26rem]">
          <Card class="shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
            <CardHeader class="space-y-2.5 pb-5 text-center">
              <CardTitle class="text-[1.4rem] font-semibold leading-snug tracking-[-0.01em] text-primary sm:text-[1.5rem]">Sistem Antrean PST</CardTitle>
              <CardDescription class="text-[0.8125rem] leading-relaxed">Badan Pusat Statistik Kabupaten Buton Selatan</CardDescription>
            </CardHeader>
            <CardContent class="pb-5">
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

                <Button type="submit" class="w-full font-medium text-white" disabled={isSubmitting()}>
                  {isSubmitting() ? 'Memproses...' : 'Masuk'}
                </Button>
              </form>
            </CardContent>
            <CardFooter class="flex flex-col items-center space-y-2.5 pt-4">
              <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">Silakan masuk untuk mengakses sistem</p>
              <Button variant="link" class="h-auto p-0 text-[0.8125rem] font-medium text-primary underline-offset-4 hover:underline" onClick={() => { window.location.href = '/queue-display'; }}>
                Lihat Tampilan Antrean
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
}
