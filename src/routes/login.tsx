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
      <Meta name="description" content={`Login ke ${APP_NAME} ${ORG_FULL}. Sistem manajemen antrean layanan PST.`} />
      <div class="relative grid min-h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(247,144,57,0.24),transparent_30rem),linear-gradient(135deg,#FFF8F1_0%,#FFEFE0_48%,#FFD9BA_100%)] px-4 py-8 dark:bg-[radial-gradient(circle_at_18%_12%,rgba(247,144,57,0.16),transparent_30rem),linear-gradient(135deg,#100B08_0%,#1A120E_52%,#2B1A10_100%)] lg:grid-cols-[1.08fr_0.92fr] lg:px-10">
        <div class="pointer-events-none absolute -right-20 top-16 h-80 w-80 rounded-full bg-[#F79039]/20 blur-3xl" />
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 z-10 rounded-md border border-transparent p-2 text-muted-foreground transition-[background-color,color,border-color] hover:border-input/80 hover:bg-white/80 hover:text-foreground dark:hover:bg-white/[0.08]"
          aria-label="Ganti tema"
          title={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          <Show when={theme() === 'dark'} fallback={<Moon size={18} class="text-[#7A6251] dark:text-[#D4B39A]" />}>
            <Sun size={18} class="text-[#D38A35] dark:text-[#F0B46D]" />
          </Show>
        </button>

        <section class="relative hidden items-center lg:flex">
          <div class="max-w-2xl pl-6">
            <p class="mb-4 inline-flex rounded-full border border-[#F0C6A4] bg-white/60 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.05] dark:text-[#F6C39C]">PST Buton Selatan</p>
            <h1 class="text-6xl font-black leading-[0.93] tracking-[-0.07em] text-[#2C1B12] dark:text-[#FFF5EC]">Panel antrean yang terasa hidup.</h1>
            <p class="mt-6 max-w-xl text-base leading-8 text-[#765541] dark:text-[#D9B79E]">Kelola nomor antrean, layanan, petugas, video informasi, dan evaluasi layanan dari satu ruang kerja visual yang hangat dan mudah dipindai.</p>
          </div>
        </section>

        <div class="relative flex w-full items-center justify-center">
          <Card class="w-full max-w-[28rem] border-white/80 bg-white/76 shadow-[0_35px_100px_-58px_rgba(92,44,12,0.86)] dark:border-white/10 dark:bg-white/[0.06]">
            <CardHeader class="space-y-3 pb-5 text-center">
              <CardTitle class="text-[2rem] font-black leading-none tracking-[-0.05em] text-[#3B2417] dark:text-[#FFF1E6] sm:text-[2.25rem]">{APP_NAME}</CardTitle>
              <CardDescription class="text-sm leading-relaxed text-[#7A5C49] dark:text-[#D8B9A2]">{ORG_FULL}</CardDescription>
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
                  <div role="alert" class="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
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
