import { Title, Meta } from '@solidjs/meta';
import { createSignal, Show } from 'solid-js';
import {
  Sun, Moon, Users, Monitor, ListOrdered, BarChart2,
  CheckCircle, Shield, Bell
} from 'lucide-solid';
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

      {/* Skip link */}
      <a
        href="#login-form"
        class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:left-4 focus:top-4 focus:rounded-md focus:bg-[#B04E1E] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Lewati ke formulir login
      </a>

      {/* Outer: full viewport, no scroll */}
      <div class="relative min-h-screen w-full bg-[#F5EDE4] dark:bg-[#0A0604]">

        {/* Grid: kiri info, kanan form — mirip WA Gate */}
        <section
          aria-label="Informasi sistem"
          class="relative mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-3 py-5 sm:px-5 sm:py-8 lg:grid-cols-[1fr_540px] lg:px-8"
        >

          {/* ── LEFT: Branding & Info ── */}
          <div class="hidden lg:block">

            {/* Logo + Org */}
            <div class="mb-6 flex items-center gap-4">
              <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-16 w-auto object-contain dark:hidden" />
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-16 w-auto object-contain dark:block" />
              <div>
                <p class="text-2xl font-bold tracking-tight text-[#1C0F08] dark:text-white">{APP_NAME}</p>
                <p class="text-xs uppercase tracking-[0.2em] text-[#B04E1E] dark:text-[#F0B46D]/80">BPS Kabupaten Buton Selatan</p>
              </div>
            </div>

            {/* Badge — dihapus per request */}

            {/* Headline */}
            <h1 class="text-4xl font-semibold leading-tight tracking-tight text-[#1C0F08] dark:text-white md:text-5xl lg:text-[3.25rem]">
              Panel antrean<br />
              <span class="text-[#B04E1E] dark:text-[#F0B46D]">yang terasa hidup.</span>
            </h1>

            {/* Description */}
            <p class="mt-4 max-w-xl text-base leading-6 text-[#5C3D2A] dark:text-[#C4A08A]">
              Sistem manajemen antrean terpadu untuk Pelayanan Statistik Terpadu (PST) BPS.
              Dirancang untuk mempercepat alur layanan, meningkatkan kepuasan pengunjung,
              dan menyediakan data evaluasi yang akurat.
            </p>

            {/* Feature badges — grid 2 kolom seperti WA Gate */}
            <div class="mt-6 grid max-w-xl grid-cols-2 gap-3">
              <div class="flex items-center gap-3 rounded-2xl border border-[#C07840]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#3D1F0A] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F0D9C0]">
                <Users size={15} class="shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                Manajemen Multi-Role
              </div>
              <div class="flex items-center gap-3 rounded-2xl border border-[#C07840]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#3D1F0A] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F0D9C0]">
                <Monitor size={15} class="shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                Display TV Real-Time
              </div>
              <div class="flex items-center gap-3 rounded-2xl border border-[#C07840]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#3D1F0A] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F0D9C0]">
                <Bell size={15} class="shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                Pengingat SKD
              </div>
              <div class="flex items-center gap-3 rounded-2xl border border-[#C07840]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#3D1F0A] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F0D9C0]">
                <BarChart2 size={15} class="shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                Analitik & Laporan
              </div>
              <div class="flex items-center gap-3 rounded-2xl border border-[#C07840]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#3D1F0A] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F0D9C0]">
                <ListOrdered size={15} class="shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                Antrean Tertata
              </div>
              <div class="flex items-center gap-3 rounded-2xl border border-[#C07840]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#3D1F0A] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F0D9C0]">
                <Shield size={15} class="shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                Autentikasi Aman
              </div>
            </div>

            {/* Trust badges */}
            <div class="mt-5 flex flex-wrap gap-3">
              <span class="flex items-center gap-1.5 rounded-full border border-[#C07840]/20 bg-white/60 px-3 py-1.5 text-xs text-[#5C3D2A] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/50">
                <CheckCircle size={11} aria-hidden="true" class="text-emerald-500" />
                WCAG 2.1 AA
              </span>
            </div>
          </div>

          {/* ── RIGHT: Login Form ── */}
          <main id="login-form" class="relative w-full pt-12 sm:pt-10 lg:pt-0">

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              class="absolute right-1 top-0 z-10 inline-flex items-center gap-2 rounded-full border border-[#C07840]/25 bg-white/85 px-3 py-2 text-xs font-bold text-[#6B4C3B] shadow-sm backdrop-blur transition-colors hover:bg-[#FFF0E6] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 dark:border-white/10 dark:bg-white/[0.08] dark:text-[#F0D9C0] dark:hover:bg-white/12 dark:focus:ring-offset-[#0A0604] lg:-top-4 lg:right-0"
              aria-label={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            >
              <Show when={theme() === 'dark'} fallback={<Moon size={16} aria-hidden="true" />}>
                <Sun size={16} aria-hidden="true" />
              </Show>
              <span>{theme() === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>

            {/* Card */}
            <div class="rounded-[1.75rem] border border-[#D4B39A]/40 bg-white/90 p-5 shadow-[0_8px_32px_-8px_rgba(28,15,8,0.18)] backdrop-blur dark:border-white/10 dark:bg-[#1A0E08]/90 dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)] sm:p-8 lg:rounded-3xl lg:p-12">

              {/* Mobile logo */}
              <div class="mb-6 flex items-center gap-3 lg:hidden">
                <img src="/antrean_light.png" alt="Logo Sistem Antrean PST" class="h-11 w-auto max-w-[7.5rem] object-contain dark:hidden" />
                <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="hidden h-11 w-auto max-w-[7.5rem] object-contain dark:block" />
                <div>
                  <p class="text-sm font-bold text-[#1C0F08] dark:text-white">{APP_NAME}</p>
                  <p class="text-[11px] text-[#B04E1E] dark:text-[#F0B46D]/80">BPS Kabupaten Buton Selatan</p>
                </div>
              </div>

              {/* Heading */}
              <div class="mb-5 sm:mb-6">
                <div class="mb-3 inline-flex rounded-full border border-[#C07840]/30 bg-[#FFF0E6] px-3 py-1 text-xs font-medium text-[#B04E1E] dark:border-[#F0B46D]/20 dark:bg-[#F0B46D]/10 dark:text-[#F0B46D]">
                  Masuk Dashboard
                </div>
                <h2 class="text-[1.7rem] font-semibold leading-tight tracking-tight text-[#1C0F08] dark:text-[#FFF5EC] sm:text-2xl">
                  Selamat datang
                </h2>
                <p class="mt-1 text-sm text-[#6B4C3B] dark:text-[#C4A08A]">
                  Masuk untuk melanjutkan ke {APP_NAME}.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} novalidate class="space-y-4">
                <div>
                  <label for="username" class="mb-1.5 block text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]">
                    Username
                  </label>
                  <input
                    id="username" type="text" name="username"
                    autocomplete="username" required aria-required="true"
                    placeholder="Masukkan username"
                    value={username()}
                    onInput={(e) => setUsername(e.currentTarget.value)}
                    disabled={isSubmitting()}
                    class="w-full rounded-xl border border-[#D4B39A] bg-[#FFFAF7] px-4 py-3 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#B04E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/25 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:bg-white/[0.09] dark:focus:ring-[#F0B46D]/20"
                  />
                </div>

                <div>
                  <label for="password" class="mb-1.5 block text-sm font-medium text-[#1C0F08] dark:text-[#FFF1E6]">
                    Password
                  </label>
                  <input
                    id="password" type="password" name="password"
                    autocomplete="current-password" required aria-required="true"
                    placeholder="Masukkan password"
                    value={password()}
                    onInput={(e) => setPassword(e.currentTarget.value)}
                    disabled={isSubmitting()}
                    class="w-full rounded-xl border border-[#D4B39A] bg-[#FFFAF7] px-4 py-3 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#B04E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/25 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:bg-white/[0.09] dark:focus:ring-[#F0B46D]/20"
                  />
                </div>

                <Show when={error()}>
                  <div role="alert" aria-live="assertive"
                    class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/40 dark:bg-red-900/20 dark:text-red-400">
                    {error()}
                  </div>
                </Show>

                <button
                  type="submit"
                  disabled={isSubmitting()}
                  aria-busy={isSubmitting()}
                  class="mt-1 w-full rounded-xl bg-[#B04E1E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D14] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-[#0A0604]"
                >
                  {isSubmitting() ? 'Memproses...' : 'Masuk ke Sistem'}
                </button>
              </form>

            </div>

            {/* CTA Tampilan Antrean — di luar card */}
            <div class="mt-4 rounded-2xl border border-[#C07840]/25 bg-white/60 px-4 py-4 backdrop-blur dark:border-white/10 dark:bg-white/[0.04] sm:flex sm:items-center sm:gap-3 sm:px-6">
              <div class="flex items-center gap-2.5">
                <Monitor size={16} class="mt-0.5 shrink-0 text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
                <span class="text-sm leading-5 text-[#5C3D2A] dark:text-[#C4A08A]">Ingin melihat tampilan antrean publik?</span>
              </div>
              <button
                type="button"
                onClick={() => { window.location.href = '/tampilan-antrean'; }}
                class="mt-3 w-full shrink-0 rounded-xl border border-[#B04E1E] px-4 py-2 text-sm font-semibold text-[#B04E1E] transition-colors hover:bg-[#B04E1E] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 dark:border-[#F0B46D] dark:text-[#F0B46D] dark:hover:bg-[#F0B46D] dark:hover:text-[#1C0F08] dark:focus:ring-offset-[#0A0604] sm:ml-auto sm:mt-0 sm:w-auto"
              >
                Lihat Tampilan Antrean
              </button>
            </div>
          </main>
        </section>
      </div>
    </>
  );
}
