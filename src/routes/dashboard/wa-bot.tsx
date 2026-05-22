import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { getWaBotConfig, saveWaBotConfig, testWaBotConnection, type WaBotConfigView } from '~/server/api/wa-bot-config';
import { APP_SHORT } from '~/lib/constants';

export default function WaBotConfigPage() {
  const [config, setConfig] = createSignal<WaBotConfigView | null>(null);
  const [apiBaseUrl, setApiBaseUrl] = createSignal('');
  const [apiKey, setApiKey] = createSignal('');
  const [isEnabled, setIsEnabled] = createSignal(false);
  const [loading, setLoading] = createSignal(true);
  const [saving, setSaving] = createSignal(false);
  const [testing, setTesting] = createSignal(false);
  const [message, setMessage] = createSignal<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  let messageTimer: number | undefined;

  onCleanup(() => {
    if (messageTimer !== undefined) window.clearTimeout(messageTimer);
  });

  const showMessage = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (messageTimer !== undefined) window.clearTimeout(messageTimer);
    setMessage({ text, type });
    messageTimer = window.setTimeout(() => setMessage(null), 5000);
  };

  const loadConfig = async () => {
    setLoading(true);
    const result = await getWaBotConfig();
    if (result.success) {
      setConfig(result.data);
      setApiBaseUrl(result.data?.apiBaseUrl ?? '');
      setIsEnabled(result.data?.isEnabled ?? false);
    } else {
      showMessage(result.error.message, 'error');
    }
    setLoading(false);
  };

  onMount(() => void loadConfig());

  const handleSave = async () => {
    setSaving(true);
    const result = await saveWaBotConfig({ apiBaseUrl: apiBaseUrl(), apiKey: apiKey(), isEnabled: isEnabled() });
    if (result.success) {
      setConfig(result.data);
      setApiKey('');
      showMessage('Konfigurasi API WA Bot berhasil disimpan', 'success');
    } else {
      showMessage(result.error.message, 'error');
    }
    setSaving(false);
  };

  const handleTest = async () => {
    setTesting(true);
    const result = await testWaBotConnection();
    if (result.success) {
      setConfig(result.data);
      showMessage(result.data.status === 'CONNECTED' ? 'Koneksi WA Bot berhasil' : result.data.lastError || 'Koneksi WA Bot gagal', result.data.status === 'CONNECTED' ? 'success' : 'error');
    } else {
      showMessage(result.error.message, 'error');
    }
    setTesting(false);
  };

  const statusClass = () => {
    const status = config()?.status;
    if (status === 'CONNECTED') return 'bg-green-50 text-green-700 ring-green-600/20';
    if (status === 'ERROR') return 'bg-red-50 text-red-700 ring-red-600/20';
    return 'bg-muted text-muted-foreground ring-border';
  };

  return (
    <>
      <Title>Sambungkan API WA BOT - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="space-y-5 p-4">
        <div>
          <h1 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-foreground">Sambungkan API WA BOT</h1>
          <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">Konfigurasi koneksi ke bot WhatsApp eksternal. Bot tidak berjalan di repo ini.</p>
        </div>

        <Show when={message()}>
          <div class={`rounded-md px-4 py-3 text-sm ${message()!.type === 'success' ? 'bg-green-50 text-green-700' : message()!.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300'}`}>
            {message()!.text}
          </div>
        </Show>

        <div class="rounded-md border border-input/80 bg-card text-card-foreground p-5 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <Show
            when={!loading()}
            fallback={
              <div class="space-y-4">
                <div class="space-y-2">
                  <div class="h-4 w-40 animate-pulse rounded bg-muted" />
                  <div class="h-10 w-full animate-pulse rounded-md border border-input bg-muted" />
                </div>
                <div class="space-y-2">
                  <div class="h-4 w-24 animate-pulse rounded bg-muted" />
                  <div class="h-10 w-full animate-pulse rounded-md border border-input bg-muted" />
                </div>
                <div class="h-9 w-40 animate-pulse rounded-md bg-muted" />
                <p class="text-sm text-muted-foreground">Memuat konfigurasi WA Bot...</p>
              </div>
            }
          >
            <div class="grid gap-6 lg:grid-cols-3">
              <div class="space-y-4 lg:col-span-2">
                <div>
                  <label for="wa-bot-api-base-url" class="mb-1 block text-sm font-medium text-foreground">Bot API Base URL</label>
                  <input
                    id="wa-bot-api-base-url"
                    value={apiBaseUrl()}
                    onInput={(e) => setApiBaseUrl(e.currentTarget.value)}
                    placeholder="https://wa-bot.example.com"
                    class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                  />
                  <p class="mt-1 text-xs text-muted-foreground">Aplikasi akan menguji endpoint <code>/health</code> dengan header Authorization Bearer.</p>
                </div>

                <div>
                  <label for="wa-bot-api-key" class="mb-1 block text-sm font-medium text-foreground">API Key</label>
                  <input
                    id="wa-bot-api-key"
                    value={apiKey()}
                    onInput={(e) => setApiKey(e.currentTarget.value)}
                    type="password"
                    autocomplete="new-password"
                    placeholder={config() ? 'Kosongkan jika tidak ingin mengganti API key' : 'Masukkan API key'}
                    class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                  />
                  <p class="mt-1 text-xs text-muted-foreground">API key disimpan terenkripsi dan tidak pernah ditampilkan ulang setelah disimpan.</p>
                </div>

                <div class="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEnabled(!isEnabled())}
                    class={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isEnabled() ? 'bg-orange-600' : 'bg-muted-foreground/30'}`}
                    aria-pressed={isEnabled()}
                    aria-label="Aktifkan atau nonaktifkan bot WhatsApp"
                  >
                    <span class={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${isEnabled() ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                  <div>
                    <div class="text-sm font-medium text-foreground">Aktifkan koneksi WA Bot</div>
                    <div class="text-xs text-muted-foreground">Jika nonaktif, fitur pengiriman via WA Bot akan dianggap tidak tersedia.</div>
                  </div>
                </div>

                <div class="flex flex-wrap gap-2 pt-2">
                  <button type="button" onClick={() => void handleSave()} disabled={saving()} class="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
                    {saving() ? 'Menyimpan...' : 'Simpan Konfigurasi'}
                  </button>
                  <button type="button" onClick={() => void handleTest()} disabled={testing() || !config()} class="h-9 rounded-md border border-input px-3 text-sm font-medium hover:bg-muted disabled:opacity-60">
                    {testing() ? 'Menguji...' : 'Uji Koneksi'}
                  </button>
                </div>
              </div>

              <div class="rounded-md border border-input/80 bg-background p-4">
                <h2 class="text-base font-medium text-foreground">Status Koneksi</h2>
                <div class="mt-4 space-y-3 text-sm">
                  <div>
                    <div class="text-xs text-muted-foreground">Status</div>
                    <span class={`mt-1 inline-flex rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${statusClass()}`}>{config()?.status ?? 'BELUM DIKONFIGURASI'}</span>
                  </div>
                  <div>
                    <div class="text-xs text-muted-foreground">API Key</div>
                    <div class="font-mono text-sm">{config()?.apiKeyPreview ?? '-'}</div>
                  </div>
                  <div>
                    <div class="text-xs text-muted-foreground">Terakhir diuji</div>
                    <div>{config()?.lastTestedAt ? new Date(config()!.lastTestedAt!).toLocaleString('id-ID') : '-'}</div>
                  </div>
                  <div>
                    <div class="text-xs text-muted-foreground">Update terakhir</div>
                    <div>{config()?.updatedAt ? new Date(config()!.updatedAt).toLocaleString('id-ID') : '-'}</div>
                  </div>
                  <Show when={config()?.lastError}>
                    <div>
                      <div class="text-xs text-muted-foreground">Error terakhir</div>
                      <div class="break-words text-red-600">{config()!.lastError}</div>
                    </div>
                  </Show>
                </div>
              </div>
            </div>
          </Show>
        </div>

        <div class="rounded-md border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800 dark:border-orange-900/40 dark:bg-orange-950/30 dark:text-orange-300">
          <strong>Catatan keamanan:</strong> bot WhatsApp akan dibuat di service terpisah. Repo ini hanya menyimpan konfigurasi koneksi eksternal dan tidak menjalankan wwebjs/WhatsApp client.
        </div>
      </div>
    </>
  );
}
