import { Title } from '@solidjs/meta';
import { createSignal, createResource, Show, onMount } from 'solid-js';
import { useParams } from '@solidjs/router';
import { validateQrUuid, getActiveServices, submitVisitorForm } from '~/server/api/visitor';
import { useTheme } from '~/components/theme-provider';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Select, type SelectOption } from '~/components/ui/select';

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

  // Form state
  const [name, setName] = createSignal('');
  const [phone, setPhone] = createSignal('');
  const [institution, setInstitution] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [serviceId, setServiceId] = createSignal('');
  const [queueType, setQueueType] = createSignal<'ONLINE' | 'OFFLINE'>('OFFLINE');

  const [isSubmitting, setIsSubmitting] = createSignal(false);
  const [submitError, setSubmitError] = createSignal('');
  const [submitSuccess, setSubmitSuccess] = createSignal<SubmitSuccess | null>(null);

  // Fetch active services
  const [servicesData] = createResource(async () => {
    const response = await getActiveServices();
    if (response.success && response.data) {
      return response.data.map((s) => ({ value: s.id, label: s.name }));
    }
    return [];
  });

  // Validate UUID on mount
  onMount(async () => {
    try {
      const response = await validateQrUuid(params.uuid);
      if (response.success && response.data) {
        setTempUuid(response.data.tempUuid);
      } else {
        setValidationError(response.error ?? 'QR Code tidak valid atau sudah kedaluwarsa');
      }
    } catch {
      setValidationError('Gagal memvalidasi QR Code');
    } finally {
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

      if (response.success && response.data) {
        setSubmitSuccess({
          queueNumber: response.data.queueNumber,
          trackingLink: response.data.trackingLink,
        });
      } else {
        setSubmitError(response.error ?? 'Gagal mendaftar antrean');
      }
    } catch {
      setSubmitError('Terjadi kesalahan jaringan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const serviceOptions = (): SelectOption[] => servicesData() ?? [];

  return (
    <>
      <Title>Pendaftaran Antrean - PST BPS Buton Selatan</Title>
      <div class="relative flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8 dark:bg-gray-900">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          class="absolute right-4 top-4 rounded-md p-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700"
          aria-label="Toggle theme"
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

        {/* Loading state */}
        <Show when={isValidating()}>
          <Card class="w-full max-w-md">
            <CardContent class="flex items-center justify-center p-12">
              <div class="text-center">
                <svg class="mx-auto h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p class="mt-4 text-gray-600 dark:text-gray-400">Memvalidasi QR Code...</p>
              </div>
            </CardContent>
          </Card>
        </Show>

        {/* Validation error */}
        <Show when={!isValidating() && validationError()}>
          <Card class="w-full max-w-md">
            <CardContent class="p-8 text-center">
              <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                <svg class="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 class="text-xl font-semibold text-gray-900 dark:text-gray-100">QR Code Tidak Valid</h2>
              <p class="mt-2 text-gray-600 dark:text-gray-400">{validationError()}</p>
              <p class="mt-4 text-sm text-gray-500 dark:text-gray-500">
                Silakan scan ulang QR Code yang tersedia di loket PST.
              </p>
            </CardContent>
          </Card>
        </Show>

        {/* Success state */}
        <Show when={!isValidating() && !validationError() && submitSuccess()}>
          {(success) => (
            <Card class="w-full max-w-md">
              <CardContent class="p-8 text-center">
                <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                  <svg class="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 class="text-xl font-semibold text-gray-900 dark:text-gray-100">Pendaftaran Berhasil!</h2>
                <div class="mt-4 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/30">
                  <p class="text-sm text-blue-600 dark:text-blue-300">Nomor Antrean Anda</p>
                  <p class="text-5xl font-black text-blue-700 dark:text-blue-200">
                    {String(success().queueNumber).padStart(3, '0')}
                  </p>
                </div>
                <div class="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <p>Silakan tunggu nomor antrean Anda dipanggil.</p>
                  <p>
                    Tracking ID: <span class="font-mono font-medium text-gray-900 dark:text-gray-200">{success().trackingLink}</span>
                  </p>
                </div>
                <a
                  href={`/visitor-form/track?id=${success().trackingLink}`}
                  class="mt-4 inline-block text-sm text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Lacak antrean Anda
                </a>
              </CardContent>
            </Card>
          )}
        </Show>

        {/* Registration form */}
        <Show when={!isValidating() && !validationError() && !submitSuccess()}>
          <Card class="w-full max-w-md">
            <CardHeader class="text-center">
              <CardTitle class="text-xl">Pendaftaran Antrean</CardTitle>
              <CardDescription>PST - BPS Kabupaten Buton Selatan</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} class="space-y-4">
                <Input
                  id="visitor-name"
                  label="Nama"
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={name()}
                  onInput={(e) => setName(e.currentTarget.value)}
                  disabled={isSubmitting()}
                  required
                />
                <Input
                  id="visitor-phone"
                  label="No. HP"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={phone()}
                  onInput={(e) => setPhone(e.currentTarget.value)}
                  disabled={isSubmitting()}
                  required
                />
                <Input
                  id="visitor-institution"
                  label="Instansi (opsional)"
                  type="text"
                  placeholder="Nama instansi"
                  value={institution()}
                  onInput={(e) => setInstitution(e.currentTarget.value)}
                  disabled={isSubmitting()}
                />
                <Input
                  id="visitor-email"
                  label="Email (opsional)"
                  type="email"
                  placeholder="email@contoh.com"
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                  disabled={isSubmitting()}
                />

                <Select
                  label="Layanan"
                  options={serviceOptions()}
                  value={serviceId()}
                  onChange={(val) => setServiceId(val)}
                  placeholder="Pilih layanan"
                  disabled={isSubmitting()}
                />

                {/* Queue type radio */}
                <fieldset class="space-y-2">
                  <legend class="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Tipe Antrean
                  </legend>
                  <div class="flex gap-4">
                    <label class="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="queueType"
                        value="OFFLINE"
                        checked={queueType() === 'OFFLINE'}
                        onChange={() => setQueueType('OFFLINE')}
                        disabled={isSubmitting()}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span class="text-sm text-gray-700 dark:text-gray-300">Offline (Datang langsung)</span>
                    </label>
                    <label class="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="queueType"
                        value="ONLINE"
                        checked={queueType() === 'ONLINE'}
                        onChange={() => setQueueType('ONLINE')}
                        disabled={isSubmitting()}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span class="text-sm text-gray-700 dark:text-gray-300">Online</span>
                    </label>
                  </div>
                </fieldset>

                <Show when={submitError()}>
                  <div class="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
                    {submitError()}
                  </div>
                </Show>

                <Button
                  type="submit"
                  class="w-full"
                  disabled={isSubmitting() || !name() || !phone() || !serviceId()}
                >
                  <Show when={isSubmitting()} fallback="Daftar Antrean">
                    <svg class="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Mendaftar...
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
