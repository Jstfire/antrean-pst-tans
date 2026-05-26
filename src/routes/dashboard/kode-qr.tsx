import { createSignal, onCleanup, onMount, Show, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Download } from 'lucide-solid';
import { Button } from '~/components/ui/button';
import { ORG_NAME, APP_SHORT } from '~/lib/constants';

const PUBLIC_VISITOR_URL = 'https://antrean.buseldata.com/form-pengunjung/akses-publik';
const QR_CODE_IMAGE_PATH = '/qrcodes/pst-qrcode-public.png';
const QR_CODE_ASSET_VERSION = '20260526-direct-akses-publik';

const QRCodePage: Component = () => {
  const [isLoading, setIsLoading] = createSignal(true);
  const qrCodeUrl = `${QR_CODE_IMAGE_PATH}?v=${QR_CODE_ASSET_VERSION}`;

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
        <div class="mx-auto w-full max-w-4xl px-3 py-4 sm:px-5 lg:px-6">
          <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_10%,rgba(247,144,57,0.24),transparent_20rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 text-center shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-7">
            <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Visitor Access</p>
            <h1 class="text-[2.25rem] font-semibold leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] md:text-[3rem]">
              QR Code PST {ORG_NAME}
            </h1>
            <p class="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">Cetak atau tampilkan kode ini agar pengunjung langsung masuk ke alur layanan tanpa mengetik URL manual.</p>
            <p class="mx-auto mt-3 max-w-2xl rounded-full border border-white/75 bg-white/70 px-4 py-2 font-mono text-xs text-[#4B2A18] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F7D2B6]">
              {PUBLIC_VISITOR_URL}
            </p>
          </section>

          <div class="mt-6 flex flex-col items-center space-y-6">
            <div class="rounded-[2rem] border border-white/85 bg-white/82 p-4 shadow-[0_28px_70px_-42px_rgba(92,44,12,0.82)] ring-1 ring-black/[0.025] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.07]">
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

          <div class="mt-6 rounded-[1.5rem] border border-white/75 bg-white/74 p-5 text-card-foreground shadow-[0_22px_60px_-42px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06]">
            <h2 class="mb-3 text-base font-medium text-foreground">Informasi QR Code</h2>
            <p class="mb-4 text-[0.8125rem] leading-relaxed text-muted-foreground">
              Scan QR code ini untuk mengakses form antrean PST {ORG_NAME} melalui alamat resmi {PUBLIC_VISITOR_URL}.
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
