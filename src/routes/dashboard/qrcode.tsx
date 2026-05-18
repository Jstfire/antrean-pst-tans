import { createSignal, createResource, Show, onMount, type Component } from 'solid-js';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Download, Printer, QrCode, Info } from 'lucide-solid';

const QR_VISITOR_PATH = '/visitor/form';

const QRCodePage: Component = () => {
  const [qrDataUrl, setQrDataUrl] = createSignal<string>('');
  const [visitorUrl, setVisitorUrl] = createSignal<string>('');

  onMount(() => {
    const baseUrl = window.location.origin;
    setVisitorUrl(`${baseUrl}${QR_VISITOR_PATH}`);
  });

  const [qrImage] = createResource(
    () => visitorUrl(),
    async (url) => {
      if (!url) return '';
      // Dynamic import qrcode to generate data URL
      const QRCode = await import('qrcode');
      const dataUrl = await QRCode.toDataURL(url, {
        width: 512,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });
      setQrDataUrl(dataUrl);
      return dataUrl;
    }
  );

  const handleDownload = () => {
    const dataUrl = qrDataUrl();
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.download = 'qrcode-antrean.png';
    link.href = dataUrl;
    link.click();
  };

  const handlePrint = () => {
    const dataUrl = qrDataUrl();
    if (!dataUrl) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code Antrean</title>
          <style>
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              font-family: sans-serif;
            }
            img { max-width: 400px; width: 100%; }
            h2 { margin-bottom: 8px; }
            p { color: #666; font-size: 14px; margin-top: 4px; }
          </style>
        </head>
        <body>
          <h2>Scan QR Code untuk Mengambil Antrean</h2>
          <img src="${dataUrl}" alt="QR Code Antrean" />
          <p>${visitorUrl()}</p>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
          QR Code
        </h2>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Generate dan kelola QR Code untuk pengambilan antrean
        </p>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        {/* QR Code Display */}
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2 text-lg">
              <QrCode class="h-5 w-5" />
              QR Code Antrean
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-col items-center gap-4">
              <Show
                when={qrImage() && !qrImage.loading}
                fallback={
                  <div class="flex h-64 w-64 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                    <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                  </div>
                }
              >
                <div class="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700">
                  <img
                    src={qrImage()!}
                    alt="QR Code untuk form pengambilan antrean"
                    class="h-64 w-64"
                  />
                </div>
              </Show>

              <p class="text-center text-sm text-gray-500 dark:text-gray-400">
                URL: <span class="font-mono text-xs">{visitorUrl()}</span>
              </p>

              <div class="flex flex-wrap gap-3">
                <Button onClick={handleDownload} disabled={!qrDataUrl()}>
                  <Download class="mr-2 h-4 w-4" />
                  Download PNG
                </Button>
                <Button variant="outline" onClick={handlePrint} disabled={!qrDataUrl()}>
                  <Printer class="mr-2 h-4 w-4" />
                  Print
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2 text-lg">
              <Info class="h-5 w-5" />
              Informasi Penggunaan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4 text-sm text-gray-600 dark:text-gray-400">
              <div class="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                <h4 class="mb-2 font-semibold text-blue-800 dark:text-blue-300">
                  Cara Penggunaan QR Code
                </h4>
                <ol class="list-inside list-decimal space-y-2">
                  <li>Cetak atau tampilkan QR Code di area pelayanan</li>
                  <li>Pengunjung scan QR Code menggunakan kamera HP</li>
                  <li>Pengunjung akan diarahkan ke form pengambilan antrean</li>
                  <li>Pengunjung mengisi data dan memilih layanan</li>
                  <li>Nomor antrean akan otomatis diberikan</li>
                </ol>
              </div>

              <div class="rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
                <h4 class="mb-2 font-semibold text-amber-800 dark:text-amber-300">
                  Tips
                </h4>
                <ul class="list-inside list-disc space-y-2">
                  <li>Pastikan QR Code tercetak dengan jelas dan ukuran cukup besar</li>
                  <li>Letakkan di tempat yang mudah terlihat pengunjung</li>
                  <li>QR Code ini mengarah ke form antrean online</li>
                  <li>Pengunjung juga bisa mengakses URL langsung tanpa scan</li>
                </ul>
              </div>

              <div class="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <h4 class="mb-2 font-semibold text-gray-800 dark:text-gray-200">
                  Detail Teknis
                </h4>
                <dl class="space-y-1">
                  <div class="flex justify-between">
                    <dt class="text-gray-500 dark:text-gray-400">Format:</dt>
                    <dd class="font-medium text-gray-700 dark:text-gray-300">PNG (512x512px)</dd>
                  </div>
                  <div class="flex justify-between">
                    <dt class="text-gray-500 dark:text-gray-400">Tipe Antrean:</dt>
                    <dd class="font-medium text-gray-700 dark:text-gray-300">ONLINE</dd>
                  </div>
                  <div class="flex justify-between">
                    <dt class="text-gray-500 dark:text-gray-400">Target URL:</dt>
                    <dd class="font-mono text-xs text-gray-700 dark:text-gray-300">{QR_VISITOR_PATH}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default QRCodePage;
