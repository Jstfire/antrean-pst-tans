import { Title, Meta } from '@solidjs/meta';
import { createSignal, For, onCleanup, Show } from 'solid-js';
import { useNavigate, useSearchParams } from '@solidjs/router';
import { Star, Send, CheckCircle } from 'lucide-solid';
import { submitServiceRating } from '~/server/api/service-ratings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { ORG_NAME } from '~/lib/constants';

export default function ServiceRating() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [rating, setRating] = createSignal(0);
  const [hoverRating, setHoverRating] = createSignal(0);
  const [feedback, setFeedback] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);
  const [submitted, setSubmitted] = createSignal(false);
  const [error, setError] = createSignal('');
  let redirectTimer: number | undefined;

  onCleanup(() => {
    if (redirectTimer !== undefined) window.clearTimeout(redirectTimer);
  });

  const queueId = Array.isArray(searchParams.queueId) ? searchParams.queueId[0] : searchParams.queueId;
  const adminId = Array.isArray(searchParams.adminId) ? searchParams.adminId[0] : searchParams.adminId;
  const adminName = (Array.isArray(searchParams.adminName) ? searchParams.adminName[0] : searchParams.adminName) || 'Petugas';

  const handleStarClick = (value: number) => {
    setRating(value);
    setError('');
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    
    if (rating() === 0) {
      setError('Silakan pilih rating bintang');
      return;
    }

    if (!queueId || !adminId) {
      setError('Data antrean tidak valid');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const result = await submitServiceRating({
        queueId,
        adminId,
        rating: rating(),
        feedback: feedback().trim() || undefined,
      });

      if (result.success) {
        setSubmitted(true);
        redirectTimer = window.setTimeout(() => {
          navigate('/queue-display');
        }, 3000);
      } else {
        setError(result.error?.message || 'Gagal mengirim rating');
      }
    } catch (err) {
      setError('Terjadi kesalahan saat mengirim rating');
    } finally {
      setSubmitting(false);
    }
  };

  const ratingLabels = ['Sangat Buruk', 'Buruk', 'Cukup', 'Baik', 'Sangat Baik'];

  return (
    <>
      <Title>Nilai Layanan - {ORG_NAME}</Title>
      <Meta name="description" content={`Berikan penilaian dan feedback untuk layanan PST ${ORG_NAME}. Rating bintang 1-5 dan komentar untuk meningkatkan kualitas pelayanan.`} />
      <Meta property="og:title" content={`Nilai Layanan - ${ORG_NAME}`} />
      <Meta property="og:description" content={`Berikan penilaian untuk layanan PST ${ORG_NAME}. Rating bintang 1-5.`} />
      <Meta property="og:type" content="website" />
      <Meta property="og:url" content="https://antrean.buseldata.com/service-rating" />
      <Meta name="twitter:card" content="summary" />
      <Meta name="twitter:title" content={`Nilai Layanan - ${ORG_NAME}`} />
      <Meta name="twitter:description" content={`Berikan penilaian untuk layanan PST ${ORG_NAME}. Rating bintang 1-5.`} />
      <div class="flex min-h-screen items-center justify-center bg-background p-4">
        <Card class="w-full max-w-md">
          <Show
            when={!submitted()}
            fallback={
              <CardContent class="py-12 text-center">
                <CheckCircle class="mx-auto mb-4 h-16 w-16 text-green-500" />
                <h2 class="mb-2 text-xl font-semibold">Terima Kasih!</h2>
                <p class="text-sm text-muted-foreground">
                  Rating Anda telah berhasil dikirim.
                </p>
                <p class="mt-4 text-xs text-muted-foreground">
                  Anda akan diarahkan ke halaman antrean...
                </p>
              </CardContent>
            }
          >
            <CardHeader>
              <CardTitle>Nilai Layanan Kami</CardTitle>
              <CardDescription>
                Bagaimana pengalaman Anda dengan layanan dari <strong>{adminName}</strong>?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} class="space-y-6">
                <div>
                  <label class="mb-3 block text-center text-sm font-medium">
                    Berikan Rating Anda
                  </label>
                  <div class="flex justify-center gap-2">
                    <For each={[1, 2, 3, 4, 5]}>
                      {(value) => (
                        <button
                          type="button"
                          onClick={() => handleStarClick(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(0)}
                          class="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                          aria-label={`${value} bintang`}
                        >
                          <Star
                            class={`h-10 w-10 ${
                              value <= (hoverRating() || rating())
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-muted-foreground'
                            }`}
                          />
                        </button>
                      )}
                    </For>
                  </div>
                  <Show when={rating() > 0}>
                    <p class="mt-2 text-center text-sm font-medium text-primary">
                      {ratingLabels[rating() - 1]}
                    </p>
                  </Show>
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium">
                    Saran & Masukan <span class="text-muted-foreground">(Opsional)</span>
                  </label>
                  <textarea
                    value={feedback()}
                    onInput={(e) => setFeedback(e.currentTarget.value)}
                    class="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Bagikan pengalaman Anda atau saran untuk perbaikan layanan..."
                    maxLength={500}
                  />
                  <p class="mt-1 text-xs text-muted-foreground">
                    {feedback().length}/500 karakter
                  </p>
                </div>

                <Show when={error()}>
                  <div class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error()}
                  </div>
                </Show>

                <div class="flex gap-2">
                  <Button type="submit" class="flex-1" disabled={submitting()}>
                    <Send class="mr-2 h-4 w-4" />
                    {submitting() ? 'Mengirim...' : 'Kirim Rating'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/queue-display')}
                    disabled={submitting()}
                  >
                    Lewati
                  </Button>
                </div>
              </form>
            </CardContent>
          </Show>
        </Card>
      </div>
    </>
  );
}
