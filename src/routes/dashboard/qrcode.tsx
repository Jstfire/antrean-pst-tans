import { createSignal, onCleanup, onMount, Show, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Download } from 'lucide-solid';
import { Button } from '~/components/ui/button';
import { ORG_NAME, APP_SHORT } from '~/lib/constants';

const QRCodePage: Component = () => {
  const [isLoading, setIsLoading] = createSignal(true);
  const qrCodeUrl = '/qrcodes/pst-qrcode.png';

  let loadingTimer: number | undefined;

  onMount(() => {
    loadingTimer = window.setTimeout(() => setIsLoading(false), 350);
  });

  onCleanup(() => {
    if (loadingTimer !== undefined) window.clearTimeout(loadingTimer);
  });

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = 'pst_qrcode.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Title>QR Code PST {ORG_NAME} - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <Show
        when={!isLoading()}
        fallback={
          <div class="mx-auto w-full max-w-2xl px-4 py-4 md:px-4 md:py-5">
            <div class="mx-auto mb-5 h-9 w-80 max-w-full animate-pulse rounded bg-muted" />
            <div class="flex flex-col items-center space-y-6">
              <div class="h-[324px] w-[324px] max-w-full animate-pulse rounded-lg border-4 border-input bg-muted" />
              <div class="h-10 w-44 animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        }
      >
        <div class="mx-auto w-full max-w-2xl px-4 py-4 md:px-4 md:py-5">
          <h1 class="mb-5 text-center text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-foreground md:text-[2rem]">
            QR Code PST {ORG_NAME}
          </h1>

          <div class="flex flex-col items-center space-y-6">
            <div class="rounded-lg border-4 border-input/80 bg-[#FFF4EC] p-3 shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]">
              <img
                src={qrCodeUrl}
                alt={`QR Code PST ${ORG_NAME}`}
                width="300"
                height="300"
                loading="eager"
                decoding="async"
                class="h-[300px] w-[300px]"
              />
            </div>

            <Button onClick={handleDownload} class="no-print">
              <Download class="mr-2 h-5 w-5" />
              Download QR Code
            </Button>
          </div>

          <div class="mt-6 rounded-md border border-input/80 bg-card text-card-foreground p-5 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
            <h2 class="mb-3 text-base font-medium text-foreground">Informasi QR Code</h2>
            <p class="mb-4 text-[0.8125rem] leading-relaxed text-muted-foreground">
              Scan QR code ini untuk mengakses informasi PST {ORG_NAME} secara cepat dan mudah.
            </p>

            <div class="rounded-md border border-primary/30 bg-primary/10 p-4">
              <h3 class="mb-2 text-sm font-medium text-foreground">Cara Penggunaan:</h3>
              <ol class="ml-2 list-inside list-decimal space-y-2 text-[0.8125rem] leading-relaxed text-foreground">
                <li>Tampilkan QR code di area publik kantor {ORG_NAME}</li>
                <li>Pengunjung dapat memindai QR code dengan kamera smartphone</li>
                <li>QR code akan mengarahkan pengunjung ke halaman pelayanan statistik terpadu</li>
                <li>Pengunjung dapat langsung mengakses layanan antrean tanpa perlu mengetikkan URL</li>
              </ol>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
};

export default QRCodePage;
