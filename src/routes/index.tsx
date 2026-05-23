import { Title, Meta } from '@solidjs/meta';
import { createSignal, Show } from 'solid-js';
import { Sun, Moon, Users, Monitor, ClipboardList, BarChart2 } from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { useTheme } from '~/components/theme-provider';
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
      <Meta name="description" content={`Login ke ${APP_NAME} - ${ORG_FULL}. Sistem manajemen antrean layanan PST.`} />

      {/* Skip link - WCAG 2.4.1 */}
      <a
        href="#login-form"
        class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:left-4 focus:top-4 focus:rounded-md focus:bg-[#B04E1E] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke formulir login
      </a>

      <div class="flex min-h-screen w-full bg-[#FFF8F1] dark:bg-[#0F0A07]">

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 z-10 rounded-lg p-2 text-[#6B4C3B] transition-colors hover:bg-[#F0D9C8] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 dark:text-[#C4A08A] dark:hover:bg-white/10 dark:focus:ring-offset-[#0F0A07]"
          aria-label={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          <Show when={theme() === 'dark'} fallback={<Moon size={18} aria-hidden="true" />}>
            <Sun size={18} aria-hidden="true" />
          </Show>
        </button>

        {/* Left panel — branding, hidden on mobile */}
        <section
          aria-label="Informasi sistem"
          class="hidden lg:flex lg:w-[52%] flex-col justify-center px-12 xl:px-16 bg-[#FFF0E4] border-r border-[#F0D9C8] dark:bg-[#160E09] dark:border-white/[0.06]"
        >
          {/* Logo */}
          <div class="mb-10 w-36">
            <div class="rounded-xl border border-[#F0C6A4]/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.06]">
              <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-auto w-full object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-auto w-full object-contain dark:block" />
            </div>
          </div>

          {/* Headline */}
          <h1 class="text-4xl font-semibold leading-tight tracking-tight text-[#1C0F08] dark:text-[#FFF5EC]">
            Panel antrean<br />yang terasa hidup.
          </h1>
          <p class="mt-4 max-w-md text-base leading-7 text-[#6B4C3B] dark:text-[#C4A08A]">
            Kelola nomor antrean, layanan, petugas, dan evaluasi layanan dari satu ruang kerja yang hangat.
          </p>

          {/* Feature list */}
          <ul class="mt-10 space-y-5" aria-label="Fitur sistem">
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <Users size={16} />
              </span>
              <div>
                <p class="text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]">Multi-Role</p>
                <p class="text-sm text-[#6B4C3B] dark:text-[#B08E78]">SUPERADMIN, Admin, dan Petugas</p>
              </div>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <Monitor size={16} />
              </span>
              <div>
                <p class="text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]">Display TV</p>
                <p class="text-sm text-[#6B4C3B] dark:text-[#B08E78]">Tampilan antrean real-time untuk lobby</p>
              </div>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <ClipboardList size={16} />
              </span>
              <div>
                <p class="text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]">SKD Digital</p>
                <p class="text-sm text-[#6B4C3B] dark:text-[#B08E78]">Survei Kepuasan Digital dengan QR Code</p>
              </div>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <BarChart2 size={16} />
              </span>
              <div>
                <p class="text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]">Analitik</p>
                <p class="text-sm text-[#6B4C3B] dark:text-[#B08E78]">Statistik kunjungan harian hingga tahunan</p>
              </div>
            </li>
          </ul>
        </section>

        {/* Right panel — login form */}
        <main
          id="login-form"
          class="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-12"
        >
          {/* Mobile logo */}
          <div class="mb-8 w-32 lg:hidden">
            <div class="rounded-xl border border-[#F0C6A4]/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.06]">
              <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-auto w-full object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-auto w-full object-contain dark:block" />
            </div>
          </div>

          <div class="w-full max-w-sm">
            <div class="mb-8 text-center">
              <h2 class="text-2xl font-semibold text-[#1C0F08] dark:text-[#FFF5EC]">Masuk ke sistem</h2>
              <p class="mt-2 text-sm text-[#6B4C3B] dark:text-[#C4A08A]">{ORG_FULL}</p>
            </div>

            <form onSubmit={handleSubmit} novalidate class="space-y-5">
              {/* Username */}
              <div>
                <label
                  for="username"
                  class="mb-1.5 block text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  autocomplete="username"
                  required
                  aria-required="true"
                  placeholder="Masukkan username"
                  value={username()}
                  onInput={(e) => setUsername(e.currentTarget.value)}
                  disabled={isSubmitting()}
                  class="w-full rounded-lg border border-[#D4B39A] bg-white px-3.5 py-2.5 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#C05621] focus:outline-none focus:ring-2 focus:ring-[#C05621]/30 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:ring-[#F0B46D]/20"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  for="password"
                  class="mb-1.5 block text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  autocomplete="current-password"
                  required
                  aria-required="true"
                  placeholder="Masukkan password"
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                  disabled={isSubmitting()}
                  class="w-full rounded-lg border border-[#D4B39A] bg-white px-3.5 py-2.5 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#C05621] focus:outline-none focus:ring-2 focus:ring-[#C05621]/30 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:ring-[#F0B46D]/20"
                />
              </div>

              {/* Error alert */}
              <Show when={error()}>
                <div
                  role="alert"
                  aria-live="assertive"
                  class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/40 dark:bg-red-900/20 dark:text-red-400"
                >
                  {error()}
                </div>
              </Show>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting()}
                aria-busy={isSubmitting()}
                class="w-full rounded-lg bg-[#B04E1E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D14] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-[#0F0A07]"
              >
                {isSubmitting() ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div class="mt-6 text-center">
              <button
                type="button"
                onClick={() => { window.location.href = '/queue-display'; }}
                class="rounded text-sm text-[#B04E1E] underline-offset-4 transition-colors hover:text-[#8E3D14] hover:underline focus:outline-none focus:ring-2 focus:ring-[#B04E1E] dark:text-[#F0B46D] dark:hover:text-[#FFD4A0]"
              >
                Lihat Tampilan Antrean
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
