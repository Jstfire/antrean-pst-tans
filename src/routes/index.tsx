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

      <div class="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#FFF8F1] px-5 py-12 dark:bg-[#0F0A07]">

        {/* Background decoration */}
        <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div class="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#FDDFC4]/50 blur-3xl dark:bg-[#3D1F0A]/50" />
          <div class="absolute -bottom-40 -left-40 h-[480px] w-[480px] rounded-full bg-[#F0C6A4]/35 blur-3xl dark:bg-[#2A1205]/60" />
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-5 top-5 z-10 rounded-lg p-2 text-[#6B4C3B] transition-colors hover:bg-[#F0D9C8] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 dark:text-[#C4A08A] dark:hover:bg-white/10 dark:focus:ring-offset-[#0F0A07]"
          aria-label={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
        >
          <Show when={theme() === 'dark'} fallback={<Moon size={18} aria-hidden="true" />}>
            <Sun size={18} aria-hidden="true" />
          </Show>
        </button>

        {/* Card wrapper */}
        <div class="relative z-10 w-full max-w-[500px]">

          {/* Tagline */}
          <div class="mb-6 text-center">
            <h1 class="text-2xl font-semibold tracking-tight text-[#1C0F08] dark:text-[#FFF5EC]">
              Panel antrean yang terasa hidup.
            </h1>
            <p class="mt-2 text-sm leading-relaxed text-[#6B4C3B] dark:text-[#C4A08A]">
              Kelola nomor antrean, layanan, petugas, dan evaluasi layanan dari satu ruang kerja yang hangat.
            </p>
          </div>

          {/* Logo */}
          <div class="mb-7 flex justify-center">
            <div class="rounded-xl border border-[#F0C6A4]/70 bg-white/90 px-6 py-3.5 shadow-sm dark:border-white/10 dark:bg-white/[0.07]">
              <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-9 w-auto object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-9 w-auto object-contain dark:block" />
            </div>
          </div>

          {/* Login card */}
          <div class="rounded-2xl border border-[#E8C9B0]/60 bg-white px-10 py-9 shadow-[0_4px_28px_-8px_rgba(36,24,16,0.13)] dark:border-white/[0.08] dark:bg-[#1A0F09]">

            {/* Heading */}
            <div class="mb-7 text-center">
              <h1 class="text-[1.375rem] font-semibold tracking-tight text-[#1C0F08] dark:text-[#FFF5EC]">
                Masuk ke sistem
              </h1>
              <p class="mt-1.5 text-sm leading-relaxed text-[#6B4C3B] dark:text-[#C4A08A]">{ORG_FULL}</p>
            </div>

            <main id="login-form">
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
                    class="w-full rounded-lg border border-[#D4B39A] bg-[#FFFAF7] px-4 py-3 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#B04E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/25 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:bg-white/[0.09] dark:focus:ring-[#F0B46D]/20"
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
                    class="w-full rounded-lg border border-[#D4B39A] bg-[#FFFAF7] px-4 py-3 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#B04E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/25 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:bg-white/[0.09] dark:focus:ring-[#F0B46D]/20"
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
                  class="mt-1 w-full rounded-lg bg-[#B04E1E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D14] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-[#1A0F09]"
                >
                  {isSubmitting() ? 'Memproses...' : 'Masuk'}
                </button>
              </form>
            </main>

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

          {/* Feature grid */}
          <ul class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Fitur sistem">
            <li class="flex items-start gap-3 rounded-xl border border-[#E8C9B0]/60 bg-white/70 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <Users size={13} />
              </span>
              <div>
                <p class="text-xs font-semibold text-[#1C0F08] dark:text-[#FFF1E6]">Multi-Role</p>
                <p class="mt-0.5 text-[11px] leading-relaxed text-[#6B4C3B] dark:text-[#9A8272]">SUPERADMIN, Admin, dan Petugas</p>
              </div>
            </li>
            <li class="flex items-start gap-3 rounded-xl border border-[#E8C9B0]/60 bg-white/70 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <Monitor size={13} />
              </span>
              <div>
                <p class="text-xs font-semibold text-[#1C0F08] dark:text-[#FFF1E6]">Display TV</p>
                <p class="mt-0.5 text-[11px] leading-relaxed text-[#6B4C3B] dark:text-[#9A8272]">Tampilan antrean real-time untuk lobby</p>
              </div>
            </li>
            <li class="flex items-start gap-3 rounded-xl border border-[#E8C9B0]/60 bg-white/70 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <ClipboardList size={13} />
              </span>
              <div>
                <p class="text-xs font-semibold text-[#1C0F08] dark:text-[#FFF1E6]">SKD Digital</p>
                <p class="mt-0.5 text-[11px] leading-relaxed text-[#6B4C3B] dark:text-[#9A8272]">Survei Kepuasan Digital dengan QR Code</p>
              </div>
            </li>
            <li class="flex items-start gap-3 rounded-xl border border-[#E8C9B0]/60 bg-white/70 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDDFC4] text-[#B85D22] dark:bg-white/[0.08] dark:text-[#F0B46D]" aria-hidden="true">
                <BarChart2 size={13} />
              </span>
              <div>
                <p class="text-xs font-semibold text-[#1C0F08] dark:text-[#FFF1E6]">Analitik</p>
                <p class="mt-0.5 text-[11px] leading-relaxed text-[#6B4C3B] dark:text-[#9A8272]">Statistik kunjungan harian hingga tahunan</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
