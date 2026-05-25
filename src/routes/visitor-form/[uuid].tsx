import { Title, Meta } from '@solidjs/meta';
import { createSignal, Show, onMount } from 'solid-js';
import { useParams } from '@solidjs/router';
import { validateQrUuid, getActiveServices, submitVisitorForm } from '~/server/api/visitor';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { APP_SHORT, ORG_NAME, ORG_FULL } from '~/lib/constants';
type SelectOption = { value: string; label: string };

interface SubmitSuccess {
  queueNumber: number;
  trackingLink: string;
}

export default function VisitorFormPage() {
  const params = useParams<{ uuid: string }>();
  const { theme, toggleTheme } = useTheme();

  const [tempUuid, setTempUuid] = createSignal('');
  const [validationError, setValidationError] = createSignal('');
  const [isValidating, setIsValidating] = createSignal(true);
  const [serviceOptions, setServiceOptions] = createSignal<SelectOption[]>([]);
  const [isLoadingServices, setIsLoadingServices] = createSignal(true);

  const [name, setName] = createSignal('');
  const [phone, setPhone] = createSignal('');
  const [institution, setInstitution] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [serviceId, setServiceId] = createSignal('');
  const [queueType, setQueueType] = createSignal<'ONLINE' | 'OFFLINE'>('OFFLINE');

  const [isSubmitting, setIsSubmitting] = createSignal(false);
  const [submitError, setSubmitError] = createSignal('');
  const [submitSuccess, setSubmitSuccess] = createSignal<SubmitSuccess | null>(null);

  onMount(async () => {
    try {
      const [validationResponse, servicesResponse] = await Promise.all([
        validateQrUuid(params.uuid),
        getActiveServices(),
      ]);

      if (!validationResponse.success) {
        setValidationError(validationResponse.error.message ?? 'QR Code tidak valid atau sudah kedaluwarsa');
      } else if (validationResponse.data) {
        setTempUuid(validationResponse.data.tempUuid);
      }

      if (servicesResponse.success && servicesResponse.data) {
        setServiceOptions(servicesResponse.data.map((s) => ({ value: s.id, label: s.name })));
      }
    } catch {
      setValidationError('Gagal memvalidasi QR Code');
    } finally {
      setIsLoadingServices(false);
      setIsValidating(false);
    }
  });

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const response = await submitVisitorForm({
        name: name(),
        phone: phone(),
        institution: institution() || undefined,
        email: email() || undefined,
        serviceId: serviceId(),
        queueType: queueType(),
        tempUuid: tempUuid(),
      });

      if (!response.success) {
        setSubmitError(response.error.message ?? 'Gagal mendaftar antrean');
      } else if (response.data) {
        setSubmitSuccess({
          queueNumber: response.data.queueNumber,
          trackingLink: response.data.trackingLink,
        });
      }
    } catch {
      setSubmitError('Terjadi kesalahan jaringan');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Title>Form Pengunjung PST - {APP_SHORT}</Title>
      <Meta name="description" content={`Isi form pengunjung layanan PST ${ORG_NAME}. Daftarkan kunjungan Anda untuk mendapatkan nomor antrean.`} />
      <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-8">
        <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.24),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(120,53,15,0.18),transparent_36%)]" />
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 z-10 rounded-full border border-white/45 bg-white/70 p-2 text-muted-foreground shadow-lg shadow-orange-950/10 backdrop-blur-xl hover:bg-white/90 dark:border-white/10 dark:bg-zinc-950/70 dark:hover:bg-zinc-900/90"
          aria-label="Ganti tema"
        >
          <Show
            when={theme() === 'dark'}
            fallback={
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            }
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </Show>
        </button>

        <Show when={isValidating()}>
          <Card class="w-full max-w-md">
            <CardContent class="flex items-center justify-center p-12">
              <div class="text-center">
                <svg class="mx-auto h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p class="mt-4 text-muted-foreground">Memvalidasi QR Code...</p>
              </div>
            </CardContent>
          </Card>
        </Show>

        <Show when={!isValidating() && validationError()}>
          <Card class="w-full max-w-md">
            <CardContent class="p-8 text-center">
              <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                <svg class="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 class="text-xl font-semibold text-foreground">QR Code Tidak Valid</h2>
              <p class="mt-2 text-muted-foreground">{validationError()}</p>
              <p class="mt-4 text-sm text-muted-foreground">
                Silakan scan ulang QR Code yang tersedia di loket PST.
              </p>
            </CardContent>
          </Card>
        </Show>

        <Show when={!isValidating() && !validationError() && submitSuccess()}>
          {(success) => (
            <Card class="w-full max-w-md">
              <CardContent class="p-8 text-center">
                <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <svg class="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 class="text-xl font-semibold text-foreground">Antrean Berhasil Dibuat</h2>
                <div class="mt-4 rounded-[1.5rem] border border-orange-200/80 bg-orange-50/75 p-4 dark:border-orange-500/20 dark:bg-orange-500/10">
                  <p class="text-sm text-orange-700 dark:text-orange-200">Nomor Antrean Anda</p>
                  <p class="text-5xl font-black text-accent">
                    {String(success().queueNumber).padStart(3, '0')}
                  </p>
                </div>
                <div class="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p>Silakan tunggu sampai nomor antrean Anda dipanggil oleh petugas.</p>
                  <p>
                    Tracking ID: <span class="font-mono font-medium text-foreground">{success().trackingLink}</span>
                  </p>
                </div>
                <a
                  href={`/form-pengunjung/lacak?id=${success().trackingLink}`}
                  class="mt-4 inline-block text-sm text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Lacak antrean Anda
                </a>
              </CardContent>
            </Card>
          )}
        </Show>

        <Show when={!isValidating() && !validationError() && !submitSuccess()}>
          <Card class="relative w-full max-w-md overflow-hidden border-white/45 bg-white/78 shadow-[0_24px_80px_-40px_rgba(120,53,15,0.55)] backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/72">
            <CardHeader class="text-center">
              <div class="mx-auto mb-2 inline-flex rounded-full border border-orange-200/70 bg-orange-50/80 px-3 py-1 text-xs font-semibold text-orange-800 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-200">
                Registrasi Kunjungan
              </div>
              <CardTitle class="text-2xl font-semibold tracking-[-0.02em] text-primary">Form Pengunjung PST</CardTitle>
              <CardDescription>{ORG_FULL}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} class="space-y-4">
                <Input id="visitor-name" label="Nama" type="text" placeholder="Masukkan nama lengkap" value={name()} onInput={(e) => setName(e.currentTarget.value)} disabled={isSubmitting()} required />
                <Input id="visitor-phone" label="Nomor Telepon" type="tel" placeholder="Masukkan nomor telepon" value={phone()} onInput={(e) => setPhone(e.currentTarget.value)} disabled={isSubmitting()} required />
                <Input id="visitor-institution" label="Instansi (Opsional)" type="text" placeholder="Masukkan nama instansi" value={institution()} onInput={(e) => setInstitution(e.currentTarget.value)} disabled={isSubmitting()} />
                <Input id="visitor-email" label="Email (Opsional)" type="email" placeholder="Masukkan alamat email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} disabled={isSubmitting()} />

                <fieldset class="space-y-2">
                  <legend class="text-sm font-medium text-foreground">Layanan</legend>
                  <p class="text-xs text-muted-foreground">Pilih satu layanan yang ingin dikunjungi.</p>
                  <Show when={isLoadingServices()}>
                    <div class="text-sm text-muted-foreground">Memuat layanan...</div>
                  </Show>
                  <Show when={!isLoadingServices() && serviceOptions().length === 0}>
                    <div class="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                      Belum ada layanan aktif yang bisa dipilih.
                    </div>
                  </Show>
                  <Show when={!isLoadingServices() && serviceOptions().length > 0}>
                    <div class="grid gap-2">
                      {serviceOptions().map((option) => (
                        <button
                          type="button"
                          onClick={() => setServiceId(option.value)}
                          disabled={isSubmitting()}
                          class={`rounded-[1.25rem] border px-3 py-3 text-left text-sm transition ${serviceId() === option.value ? 'border-orange-500 bg-orange-50 text-orange-800 ring-2 ring-orange-500/20 dark:border-orange-300 dark:bg-orange-500/10 dark:text-orange-100 dark:ring-orange-300/20' : 'border-input/80 bg-background/70 text-card-foreground text-foreground hover:border-orange-300 hover:bg-orange-50/70 dark:hover:border-orange-500/40 dark:hover:bg-orange-500/10'}`}
                        >
                          <div class="flex items-center justify-between gap-3">
                            <span class="font-medium">{option.label}</span>
                            <Show when={serviceId() === option.value}>
                              <span class="rounded-full bg-orange-600 px-2 py-0.5 text-xs font-semibold text-white dark:bg-orange-300 dark:text-orange-950">Dipilih</span>
                            </Show>
                          </div>
                        </button>
                      ))}
                    </div>
                  </Show>
                </fieldset>

                <fieldset class="space-y-2">
                  <legend class="text-sm font-medium text-foreground">Tipe Antrean</legend>
                  <div class="flex gap-4">
                    <label class="flex cursor-pointer items-center gap-2">
                      <input type="radio" name="queueType" value="OFFLINE" checked={queueType() === 'OFFLINE'} onChange={() => setQueueType('OFFLINE')} disabled={isSubmitting()} class="h-4 w-4 text-blue-600 focus:ring-blue-500" />
                      <span class="text-sm text-foreground">Offline (Di Lokasi PST)</span>
                    </label>
                    <label class="flex cursor-pointer items-center gap-2">
                      <input type="radio" name="queueType" value="ONLINE" checked={queueType() === 'ONLINE'} onChange={() => setQueueType('ONLINE')} disabled={isSubmitting()} class="h-4 w-4 text-blue-600 focus:ring-blue-500" />
                      <span class="text-sm text-foreground">Online (Daring)</span>
                    </label>
                  </div>
                </fieldset>

                <Show when={submitError()}>
                  <div class="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
                    {submitError()}
                  </div>
                </Show>

                <Button type="submit" class="w-full" disabled={isSubmitting() || isLoadingServices() || !name() || !phone() || !serviceId()}>
                  <Show when={isSubmitting()} fallback="Kirim">
                    <svg class="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Mengirim...
                  </Show>
                </Button>
              </form>
            </CardContent>
          </Card>
        </Show>
      </div>
    </>
  );
}
