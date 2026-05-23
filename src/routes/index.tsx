import { Title, Meta } from '@solidjs/meta';
import { createSignal, Show } from 'solid-js';
import { Sun, Moon } from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { APP_NAME, ORG_FULL } from '~/lib/constants';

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
      <Title>Login - {APP_NAME}</Title>
      <Meta name="description" content={`${APP_NAME} - Login untuk mengakses dashboard admin, kelola layanan, pantau antrean, dan tingkatkan pelayanan publik.`} />
      <Meta property="og:title" content={`${APP_NAME} ${ORG_FULL}`} />
      <Meta property="og:description" content="Sistem manajemen antrean layanan PST untuk pelayanan publik yang lebih tertib dan terukur." />
      <Meta property="og:type" content="website" />
      <Meta property="og:url" content="https://antrean.buseldata.com/" />
      <Meta name="twitter:card" content="summary" />
      <Meta name="twitter:title" content={`${APP_NAME} ${ORG_FULL}`} />
      <Meta name="twitter:description" content="Sistem manajemen antrean layanan PST untuk pelayanan publik yang lebih tertib dan terukur." />
      <div class="relative flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background px-4 py-8">
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 z-10 rounded-md border border-transparent p-2 text-muted-foreground transition-[background-color,color,border-color] hover:border-input/80 hover:bg-muted/70 hover:text-foreground"
          aria-label="Ganti tema"
          title={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          <Show when={theme() === 'dark'} fallback={<Moon size={18} class="text-[#7A6251] dark:text-[#D4B39A]" />}>
            <Sun size={18} class="text-[#D38A35] dark:text-[#F0B46D]" />
          </Show>
        </button>

        <section class="w-full max-w-[54rem] rounded-2xl border border-input/80 bg-card px-4 py-3">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div class="min-w-0 md:max-w-[22rem]">
              <p class="text-sm font-semibold text-foreground">Sistem Antrean PST BPS Kabupaten Buton Selatan</p>
              <p class="mt-1 text-xs leading-relaxed text-muted-foreground">Mengelola antrean layanan, display publik, survei kepuasan, dan evaluasi kinerja petugas.</p>
            </div>
            <div class="flex flex-wrap gap-2 text-xs text-muted-foreground md:justify-end">
              <span class="rounded-lg border border-input/70 bg-background px-3 py-2">Antrean real-time</span>
              <span class="rounded-lg border border-input/70 bg-background px-3 py-2">Display TV lobby</span>
              <span class="rounded-lg border border-input/70 bg-background px-3 py-2">SKD digital</span>
              <span class="rounded-lg border border-input/70 bg-background px-3 py-2">Analitik layanan</span>
            </div>
          </div>
        </section>

        <div class="w-full max-w-[26rem]">
          <Card class="shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
            <CardHeader class="space-y-4 pb-5 text-center">
              <div class="mx-auto flex w-full max-w-[8.5rem] items-center justify-center">
                <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-auto w-full object-contain dark:hidden" />
                <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-auto w-full object-contain dark:block" />
              </div>
              <CardTitle class="sr-only">{APP_NAME}</CardTitle>
              <CardDescription class="text-[0.8125rem] leading-relaxed">{ORG_FULL}</CardDescription>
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
