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
            <div class="mb-7 max-w-[10rem] rounded-2xl border border-[#F0C6A4]/70 bg-white/70 px-5 py-4 backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
              <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-auto w-full object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-auto w-full object-contain dark:block" />
            </div>
            <h1 class="text-6xl font-black leading-[0.93] tracking-[-0.07em] text-[#2C1B12] dark:text-[#FFF5EC]">Panel antrean yang terasa hidup.</h1>
            <p class="mt-6 max-w-xl text-base leading-8 text-[#765541] dark:text-[#D9B79E]">Kelola nomor antrean, layanan, petugas, video informasi, dan evaluasi layanan dari satu ruang kerja visual yang hangat dan mudah dipindai.</p>

            <div class="mt-8 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="flex items-start gap-3 rounded-2xl border border-[#EED5C2]/60 bg-white/50 p-3.5 backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDE8D6] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <div>
                  <p class="text-sm font-semibold text-[#3C2517] dark:text-[#FFF1E6]">Multi-Role</p>
                  <p class="mt-0.5 text-xs leading-relaxed text-[#7A5C49] dark:text-[#B08E78]">Akses SUPERADMIN, Admin, dan Petugas dengan izin berbeda</p>
                </div>
              </div>
              <div class="flex items-start gap-3 rounded-2xl border border-[#EED5C2]/60 bg-white/50 p-3.5 backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDE8D6] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                </div>
                <div>
                  <p class="text-sm font-semibold text-[#3C2517] dark:text-[#FFF1E6]">Display TV</p>
                  <p class="mt-0.5 text-xs leading-relaxed text-[#7A5C49] dark:text-[#B08E78]">Tampilan antrean real-time untuk TV lobby dengan video informasi</p>
                </div>
              </div>
              <div class="flex items-start gap-3 rounded-2xl border border-[#EED5C2]/60 bg-white/50 p-3.5 backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDE8D6] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                </div>
                <div>
                  <p class="text-sm font-semibold text-[#3C2517] dark:text-[#FFF1E6]">SKD Digital</p>
                  <p class="mt-0.5 text-xs leading-relaxed text-[#7A5C49] dark:text-[#B08E78]">Survei Kepuasan Digital terintegrasi dengan QR Code</p>
                </div>
              </div>
              <div class="flex items-start gap-3 rounded-2xl border border-[#EED5C2]/60 bg-white/50 p-3.5 backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDE8D6] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                </div>
                <div>
                  <p class="text-sm font-semibold text-[#3C2517] dark:text-[#FFF1E6]">Analitik</p>
                  <p class="mt-0.5 text-xs leading-relaxed text-[#7A5C49] dark:text-[#B08E78]">Grafik dan statistik kunjungan harian hingga tahunan</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div class="relative flex w-full flex-col items-center justify-center gap-4">
          <section class="w-full max-w-[46rem] rounded-2xl border border-[#EED5C2]/80 bg-white/62 px-4 py-3 dark:border-white/10 dark:bg-white/[0.045]">
            <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div class="min-w-0 lg:max-w-[19rem]">
                <p class="text-sm font-semibold text-[#3C2517] dark:text-[#FFF1E6]">Sistem Antrean PST BPS Kabupaten Buton Selatan</p>
                <p class="mt-1 text-xs leading-relaxed text-[#7A5C49] dark:text-[#D9B79E]">Mengelola antrean layanan, display publik, survei kepuasan, dan evaluasi kinerja petugas.</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs text-[#5C3D2A] dark:text-[#D9B79E] lg:justify-end">
                <span class="rounded-lg border border-[#EED5C2]/70 bg-white/58 px-3 py-2 dark:border-white/10 dark:bg-white/[0.035]">Antrean real-time</span>
                <span class="rounded-lg border border-[#EED5C2]/70 bg-white/58 px-3 py-2 dark:border-white/10 dark:bg-white/[0.035]">Display TV lobby</span>
                <span class="rounded-lg border border-[#EED5C2]/70 bg-white/58 px-3 py-2 dark:border-white/10 dark:bg-white/[0.035]">SKD digital</span>
                <span class="rounded-lg border border-[#EED5C2]/70 bg-white/58 px-3 py-2 dark:border-white/10 dark:bg-white/[0.035]">Analitik layanan</span>
              </div>
            </div>
          </section>
          <Card class="w-full max-w-[28rem] border-white/80 bg-white/76 shadow-[0_35px_100px_-58px_rgba(92,44,12,0.86)] dark:border-white/10 dark:bg-white/[0.06]">
            <CardHeader class="space-y-4 pb-5 text-center">
              <div class="mx-auto flex w-full max-w-[8.5rem] items-center justify-center">
                <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-auto w-full object-contain dark:hidden" />
                <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-auto w-full object-contain dark:block" />
              </div>
              <CardTitle class="sr-only">{APP_NAME}</CardTitle>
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
