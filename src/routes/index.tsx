import { Title, Meta } from '@solidjs/meta';
import { createSignal, Show } from 'solid-js';
import {
  Sun, Moon, Users, Monitor, ClipboardList, BarChart2,
  CheckCircle, Zap, Shield, Bell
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

      <div class="flex min-h-screen w-full items-center justify-center bg-[#EDE0D4] p-4 dark:bg-[#080402] lg:p-10">
        <div class="flex w-full max-w-[1100px] overflow-hidden rounded-2xl shadow-[0_24px_64px_-16px_rgba(28,15,8,0.5)] dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)]" style={{"min-height":"640px"}}>

        {/* ── LEFT PANEL: Branding & Info ── */}
        <section
          aria-label="Informasi sistem"
          class="hidden lg:flex lg:w-[55%] flex-col justify-between bg-[#1C0F08] px-12 py-10 xl:px-16 xl:py-12"
        >
          {/* Top: Logo + Org */}
          <div class="flex items-center gap-5">
            <div class="rounded-xl border border-white/10 bg-white/[0.07] px-5 py-4">
              <img src="/antrean_dark.png" alt="Logo Sistem Antrean PST" class="h-20 w-auto object-contain" />
            </div>
            <div>
              <p class="text-xl font-bold text-[#F0B46D]">{APP_NAME}</p>
              <p class="text-sm text-white/65">BPS Kabupaten Buton Selatan</p>
            </div>
          </div>

          {/* Middle: Headline + Description + Features */}
          <div class="my-auto py-10">
            <div class="mb-2 inline-flex items-center gap-2 rounded-full border border-[#F0B46D]/30 bg-[#F0B46D]/10 px-3 py-1">
              <Zap size={11} class="text-[#F0B46D]" aria-hidden="true" />
              <span class="text-[11px] font-medium text-[#F0B46D]">Sistem Antrean Digital PST</span>
            </div>

            <h1 class="mt-4 text-[2.25rem] font-semibold leading-tight tracking-tight text-white xl:text-[2.5rem]">
              Panel antrean<br />
              <span class="text-[#F0B46D]">yang terasa hidup.</span>
            </h1>

            <p class="mt-4 max-w-lg text-[0.9375rem] leading-7 text-white/60">
              Sistem manajemen antrean terpadu untuk Pelayanan Statistik Terpadu (PST) BPS.
              Dirancang untuk mempercepat alur layanan, meningkatkan kepuasan pengunjung,
              dan menyediakan data evaluasi yang akurat.
            </p>

            {/* Feature list */}
            <ul class="mt-8 space-y-4" aria-label="Fitur unggulan sistem">
              <li class="flex items-start gap-4">
                <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0B46D]/15 text-[#F0B46D]" aria-hidden="true">
                  <Users size={16} />
                </span>
                <div>
                  <p class="text-sm font-semibold text-white">Manajemen Multi-Role</p>
                  <p class="mt-0.5 text-[0.8125rem] leading-relaxed text-white/55">
                    Tiga tingkat akses: SUPERADMIN untuk konfigurasi sistem, Admin untuk operasional harian, dan Petugas untuk pelayanan langsung di loket.
                  </p>
                </div>
              </li>
              <li class="flex items-start gap-4">
                <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0B46D]/15 text-[#F0B46D]" aria-hidden="true">
                  <Monitor size={16} />
                </span>
                <div>
                  <p class="text-sm font-semibold text-white">Display TV Real-Time</p>
                  <p class="mt-0.5 text-[0.8125rem] leading-relaxed text-white/55">
                    Tampilan antrean otomatis untuk layar lobby. Nomor antrean diperbarui secara langsung tanpa perlu refresh manual.
                  </p>
                </div>
              </li>
              <li class="flex items-start gap-4">
                <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0B46D]/15 text-[#F0B46D]" aria-hidden="true">
                  <ClipboardList size={16} />
                </span>
                <div>
                  <p class="text-sm font-semibold text-white">Survei Kepuasan Digital (SKD)</p>
                  <p class="mt-0.5 text-[0.8125rem] leading-relaxed text-white/55">
                    Pengunjung dapat mengisi survei kepuasan layanan via QR Code. Data terkumpul otomatis dan tersedia dalam laporan.
                  </p>
                </div>
              </li>
              <li class="flex items-start gap-4">
                <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0B46D]/15 text-[#F0B46D]" aria-hidden="true">
                  <BarChart2 size={16} />
                </span>
                <div>
                  <p class="text-sm font-semibold text-white">Analitik & Laporan</p>
                  <p class="mt-0.5 text-[0.8125rem] leading-relaxed text-white/55">
                    Statistik kunjungan harian, mingguan, dan tahunan. Pantau kinerja petugas dan tren layanan secara menyeluruh.
                  </p>
                </div>
              </li>
            </ul>

            {/* Stats row */}
            <div class="mt-8 flex gap-6 border-t border-white/[0.08] pt-6">
              <div>
                <p class="text-xl font-semibold text-white">3 Role</p>
                <p class="text-[11px] text-white/45">Tingkat akses</p>
              </div>
              <div class="border-l border-white/[0.08] pl-6">
                <p class="text-xl font-semibold text-white">Real-time</p>
                <p class="text-[11px] text-white/45">Update antrean</p>
              </div>
              <div class="border-l border-white/[0.08] pl-6">
                <p class="text-xl font-semibold text-white">QR Code</p>
                <p class="text-[11px] text-white/45">Survei kepuasan</p>
              </div>
            </div>
          </div>

          {/* Bottom: trust badges */}
          <div class="flex flex-wrap gap-3">
            <span class="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] text-white/50">
              <CheckCircle size={11} aria-hidden="true" class="text-emerald-400" />
              WCAG 2.1 AA
            </span>
            <span class="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] text-white/50">
              <Shield size={11} aria-hidden="true" class="text-blue-400" />
              Autentikasi aman
            </span>
            <span class="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] text-white/50">
              <Bell size={11} aria-hidden="true" class="text-[#F0B46D]" />
              Notifikasi WhatsApp
            </span>
          </div>
        </section>

        {/* ── RIGHT PANEL: Login Form ── */}
        <main
          id="login-form"
          class="relative flex flex-1 flex-col items-center justify-center bg-[#FFF8F1] px-8 py-12 dark:bg-[#0F0A07] lg:px-12"
        >
          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            class="absolute right-5 top-5 rounded-lg p-2 text-[#6B4C3B] transition-colors hover:bg-[#F0D9C8] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 dark:text-[#C4A08A] dark:hover:bg-white/10 dark:focus:ring-offset-[#0F0A07]"
            aria-label={theme() === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
          >
            <Show when={theme() === 'dark'} fallback={<Moon size={18} aria-hidden="true" />}>
              <Sun size={18} aria-hidden="true" />
            </Show>
          </button>

          <div class="w-full max-w-[380px]">
            {/* Mobile logo */}
            <div class="mb-8 lg:hidden">
              <div class="inline-flex items-center gap-2.5 rounded-xl border border-[#F0C6A4]/70 bg-white/90 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.07]">
                <img src="/antrean_light.png" alt="Logo" class="h-6 w-auto dark:hidden" />
                <img src="/antrean_dark.png" alt="Logo" class="hidden h-6 w-auto dark:block" />
                <span class="text-sm font-semibold text-[#1C0F08] dark:text-white">{APP_NAME}</span>
              </div>
            </div>

            {/* Heading */}
            <div class="mb-8">
              <h2 class="text-[1.375rem] font-semibold tracking-tight text-[#1C0F08] dark:text-[#FFF5EC]">
                Masuk ke sistem
              </h2>
              <p class="mt-1.5 text-sm text-[#6B4C3B] dark:text-[#C4A08A]">{ORG_FULL}</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} novalidate class="space-y-5">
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
                  class="w-full rounded-lg border border-[#D4B39A] bg-[#FFFAF7] px-4 py-3 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#B04E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/25 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:bg-white/[0.09] dark:focus:ring-[#F0B46D]/20"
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
                  class="w-full rounded-lg border border-[#D4B39A] bg-[#FFFAF7] px-4 py-3 text-sm text-[#1C0F08] placeholder:text-[#A07860] transition-colors focus:border-[#B04E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/25 disabled:opacity-50 dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFF5EC] dark:placeholder:text-[#9A8272] dark:focus:border-[#F0B46D] dark:focus:bg-white/[0.09] dark:focus:ring-[#F0B46D]/20"
                />
              </div>

              <Show when={error()}>
                <div role="alert" aria-live="assertive"
                  class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/40 dark:bg-red-900/20 dark:text-red-400">
                  {error()}
                </div>
              </Show>

              <button
                type="submit"
                disabled={isSubmitting()}
                aria-busy={isSubmitting()}
                class="mt-1 w-full rounded-lg bg-[#B04E1E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8E3D14] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-[#0F0A07]"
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
      </div>
    </>
  );
}
