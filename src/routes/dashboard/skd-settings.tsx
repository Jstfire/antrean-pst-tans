import { Title } from '@solidjs/meta';
import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Save, RotateCcw, ExternalLink, Bell } from 'lucide-solid';
import { useAuth } from '~/lib/auth-context';
import { APP_NAME, ORG_NAME } from '~/lib/constants';
import { SKD_CONFIG } from '~/lib/skd-config';
import { getSkdConfigAction, updateSkdConfigAction } from '~/server/api/skd-config';

type ToastState = { message: string; type: 'success' | 'error' };

export default function SkdSettingsPage() {
  const auth = useAuth();

  const [year, setYear] = createSignal(SKD_CONFIG.year);
  const [url, setUrl] = createSignal(SKD_CONFIG.url);
  const [narrative, setNarrative] = createSignal('');
  const [saving, setSaving] = createSignal(false);
  const [saved, setSaved] = createSignal(false);
  const [toast, setToast] = createSignal<ToastState | null>(null);
  const [loading, setLoading] = createSignal(true);

  let toastTimer: number | undefined;
  const showToast = (message: string, type: ToastState['type']) => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3500);
  };

  onCleanup(() => { if (toastTimer !== undefined) window.clearTimeout(toastTimer); });

  onMount(async () => {
    try {
      const result = await getSkdConfigAction();
      if (result.success) {
        setYear(result.data.year);
        setUrl(result.data.url);
        setNarrative(result.data.narrative ?? '');
      }
    } catch {
      showToast('Gagal memuat konfigurasi SKD.', 'error');
    } finally {
      setLoading(false);
    }
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateSkdConfigAction({ year: year(), url: url(), narrative: narrative() || undefined });
      if (!result.success) {
        showToast(result.error?.message ?? 'Gagal menyimpan konfigurasi.', 'error');
        return;
      }
      setSaved(true);
      showToast('Konfigurasi SKD berhasil disimpan.', 'success');
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      showToast('Terjadi kesalahan saat menyimpan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const result = await updateSkdConfigAction({ year: SKD_CONFIG.year, url: SKD_CONFIG.url });
      if (!result.success) {
        showToast(result.error?.message ?? 'Gagal mereset konfigurasi.', 'error');
        return;
      }
      setYear(SKD_CONFIG.year);
      setUrl(SKD_CONFIG.url);
      setNarrative('');
      showToast('Konfigurasi SKD direset ke default.', 'success');
    } catch {
      showToast('Terjadi kesalahan saat mereset.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const previewNarrative = () => {
    const n = narrative().trim();
    if (n) return n.replace('{tahun}', String(year()));
    return SKD_CONFIG.getNarrative(year());
  };

  const previewWa = () =>
    SKD_CONFIG.getWaTemplate('Bapak/Ibu', ORG_NAME, year(), url());

  if (auth.isLoading) {
    return (
      <main class="flex min-h-[60vh] items-center justify-center p-6">
        <div class="animate-pulse text-sm text-[#7A5C49] dark:text-[#C4A08A]">Memuat...</div>
      </main>
    );
  }

  if (auth.user?.role !== 'SUPERADMIN') {
    return (
      <main class="flex min-h-[60vh] items-center justify-center p-6">
        <div class="text-center">
          <p class="text-lg font-semibold text-[#1C0F08] dark:text-white">Akses Ditolak</p>
          <p class="mt-1 text-sm text-[#7A5C49] dark:text-[#C4A08A]">Halaman ini hanya untuk SUPERADMIN.</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <Title>Konfigurasi SKD — {APP_NAME}</Title>

      <main class="px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div class="mb-8">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B04E1E]/10 dark:bg-[#F0B46D]/10">
              <Bell size={20} class="text-[#B04E1E] dark:text-[#F0B46D]" aria-hidden="true" />
            </div>
            <div>
              <h1 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-[#1C0F08] dark:text-white">
                Konfigurasi SKD
              </h1>
              <p class="text-[0.8125rem] leading-relaxed text-[#7A5C49] dark:text-[#C4A08A]">
                Atur tahun, link survei, dan narasi pengingat SKD yang tampil di seluruh sistem.
              </p>
            </div>
          </div>
        </div>

        <div class="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Form */}
          <div class="space-y-5">

            {/* Tahun */}
            <div class="rounded-2xl border border-[#D4B39A]/40 bg-white/90 p-6 shadow-[0_2px_8px_-4px_rgba(28,15,8,0.10)] dark:border-white/10 dark:bg-[#1A0E08]/90">
              <label for="skd-year" class="mb-2 block text-sm font-medium text-[#3D1F0A] dark:text-[#F0D9C0]">
                Tahun SKD
              </label>
              <input
                id="skd-year"
                type="number"
                value={year()}
                onInput={(e) => setYear(parseInt(e.currentTarget.value) || SKD_CONFIG.year)}
                min="2020"
                max="2035"
                class="w-full rounded-xl border border-[#D4B39A]/50 bg-white px-4 py-2.5 text-[#1C0F08] transition focus:border-[#B04E1E] focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-[#F0B46D] dark:focus:ring-[#F0B46D]/20"
              />
              <p class="mt-1.5 text-xs text-[#7A5C49] dark:text-[#C4A08A]">
                Tahun ini akan muncul di semua teks SKD di seluruh sistem.
              </p>
            </div>

            {/* URL */}
            <div class="rounded-2xl border border-[#D4B39A]/40 bg-white/90 p-6 shadow-[0_2px_8px_-4px_rgba(28,15,8,0.10)] dark:border-white/10 dark:bg-[#1A0E08]/90">
              <label for="skd-url" class="mb-2 block text-sm font-medium text-[#3D1F0A] dark:text-[#F0D9C0]">
                Link Survei SKD
              </label>
              <div class="flex gap-2">
                <input
                  id="skd-url"
                  type="url"
                  value={url()}
                  onInput={(e) => setUrl(e.currentTarget.value)}
                  class="min-w-0 flex-1 rounded-xl border border-[#D4B39A]/50 bg-white px-4 py-2.5 font-mono text-sm text-[#1C0F08] transition focus:border-[#B04E1E] focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-[#F0B46D] dark:focus:ring-[#F0B46D]/20"
                  placeholder="https://s.bps.go.id/skd..."
                />
                <a
                  href={url()}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex items-center gap-1.5 rounded-xl border border-[#D4B39A]/50 bg-white px-3 py-2.5 text-sm text-[#7A5C49] transition hover:border-[#B04E1E] hover:text-[#B04E1E] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#C4A08A] dark:hover:border-[#F0B46D] dark:hover:text-[#F0B46D]"
                  aria-label="Buka link survei di tab baru"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>
              <p class="mt-1.5 text-xs text-[#7A5C49] dark:text-[#C4A08A]">
                Link ini digunakan di halaman tracking pengunjung dan pesan WhatsApp pengingat.
              </p>
            </div>

            {/* Narasi */}
            <div class="rounded-2xl border border-[#D4B39A]/40 bg-white/90 p-6 shadow-[0_2px_8px_-4px_rgba(28,15,8,0.10)] dark:border-white/10 dark:bg-[#1A0E08]/90">
              <label for="skd-narrative" class="mb-2 block text-sm font-medium text-[#3D1F0A] dark:text-[#F0D9C0]">
                Narasi Pengingat <span class="font-normal text-[#7A5C49] dark:text-[#C4A08A]">(opsional)</span>
              </label>
              <textarea
                id="skd-narrative"
                value={narrative()}
                onInput={(e) => setNarrative(e.currentTarget.value)}
                rows={3}
                class="w-full rounded-xl border border-[#D4B39A]/50 bg-white px-4 py-2.5 text-sm text-[#1C0F08] transition focus:border-[#B04E1E] focus:outline-none focus:ring-2 focus:ring-[#B04E1E]/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-[#F0B46D] dark:focus:ring-[#F0B46D]/20"
                placeholder="Biarkan kosong untuk menggunakan narasi default..."
              />
              <p class="mt-1.5 text-xs text-[#7A5C49] dark:text-[#C4A08A]">
                Gunakan <code class="rounded bg-[#EDE0D4] px-1 dark:bg-white/10">{'{tahun}'}</code> sebagai placeholder tahun dinamis.
              </p>
            </div>

            {/* Actions */}
            <div class="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving()}
                class="inline-flex items-center gap-2 rounded-xl bg-[#B04E1E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8E3D14] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-[#0A0604]"
              >
                <Save size={15} aria-hidden="true" />
                {saving() ? 'Menyimpan...' : 'Simpan Konfigurasi'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                class="inline-flex items-center gap-2 rounded-xl border border-[#D4B39A]/50 bg-white px-5 py-2.5 text-sm font-medium text-[#5C3D2A] transition hover:border-[#B04E1E] hover:text-[#B04E1E] focus:outline-none focus:ring-2 focus:ring-[#B04E1E] focus:ring-offset-2 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#C4A08A] dark:hover:border-[#F0B46D] dark:hover:text-[#F0B46D] dark:focus:ring-offset-[#0A0604]"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset Default
              </button>
              <Show when={saved()}>
                <span class="text-sm font-medium text-emerald-600 dark:text-emerald-400">✓ Tersimpan</span>
              </Show>
            </div>
          </div>

          {/* Preview */}
          <div class="space-y-4">
            <div class="rounded-2xl border border-[#D4B39A]/40 bg-[#FFF8F0]/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
              <p class="mb-3 text-xs font-semibold uppercase tracking-wider text-[#B04E1E] dark:text-[#F0B46D]">
                Preview Narasi Pengunjung
              </p>
              <p class="text-sm leading-6 text-[#5C3D2A] dark:text-[#C4A08A]">{previewNarrative()}</p>
              <a
                href={url()}
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B04E1E] underline-offset-2 hover:underline dark:text-[#F0B46D]"
              >
                Isi SKD {year()} <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>

            <div class="rounded-2xl border border-[#D4B39A]/40 bg-[#FFF8F0]/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
              <p class="mb-3 text-xs font-semibold uppercase tracking-wider text-[#B04E1E] dark:text-[#F0B46D]">
                Preview Pesan WhatsApp
              </p>
              <p class="whitespace-pre-wrap text-sm leading-6 text-[#5C3D2A] dark:text-[#C4A08A]">{previewWa()}</p>
            </div>
          </div>
        </div>
      </main>

      <Show when={toast()}>
        {(t) => (
          <div
            role="alert"
            class={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${
              t().type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {t().message}
          </div>
        )}
      </Show>
    </>
  );
}
