import { Title, Meta } from '@solidjs/meta';
import { useNavigate, useSearchParams } from '@solidjs/router';
import { onCleanup, onMount } from 'solid-js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
import { ORG_NAME } from '~/lib/constants';

export default function VisitorFormPreloadPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  let timer: ReturnType<typeof setTimeout> | undefined;

  onMount(() => {
    timer = setTimeout(() => {
      const uuid = String(searchParams.uuid ?? '').trim();
      if (!uuid) {
        navigate('/', { replace: true });
        return;
      }

      navigate(`/visitor-form/${encodeURIComponent(uuid)}?directToForm=true`, { replace: true });
    }, 800);
  });

  onCleanup(() => {
    if (timer) clearTimeout(timer);
  });

  return (
    <>
      <Title>Memuat Data Antrean - PST {ORG_NAME}</Title>
      <Meta name="description" content={`Memuat data antrean layanan PST ${ORG_NAME}. Mohon tunggu sebentar.`} />
      <div class="flex min-h-screen items-center justify-center bg-background px-4">
        <Card class="w-full max-w-md">
          <CardHeader class="text-center">
            <CardTitle class="text-primary">Memuat Data Antrean</CardTitle>
            <CardDescription>Badan Pusat Statistik Kabupaten Buton Selatan</CardDescription>
          </CardHeader>
          <CardContent class="flex flex-col items-center justify-center space-y-6 py-8">
            <svg class="h-16 w-16 animate-spin text-blue-600 dark:text-blue-400" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p class="text-center text-sm text-muted-foreground">
              Mohon tunggu sebentar, kami sedang menyiapkan informasi antrean untuk Anda...
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
