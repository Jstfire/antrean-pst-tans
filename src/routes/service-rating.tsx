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
          navigate('/tampilan-antrean');
        }, 3000);
      } else {
        setError(result.error?.message || 'Gagal mengirim rating');
      }
    } catch {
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
      <Meta property="og:url" content="https://antrean.buseldata.com/penilaian-layanan" />
      <Meta name="twitter:card" content="summary" />
      <Meta name="twitter:title" content={`Nilai Layanan - ${ORG_NAME}`} />
      <Meta name="twitter:description" content={`Berikan penilaian untuk layanan PST ${ORG_NAME}. Rating bintang 1-5.`} />
      <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
        <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.28),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(120,53,15,0.20),transparent_34%)]" />
        <Card class="relative w-full max-w-md overflow-hidden border-white/45 bg-white/78 shadow-[0_24px_80px_-40px_rgba(120,53,15,0.55)] backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/72">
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
            <CardHeader class="text-center">
              <div class="mx-auto mb-3 inline-flex rounded-full border border-orange-200/70 bg-orange-50/80 px-3 py-1 text-xs font-semibold text-orange-800 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-200">
                Evaluasi Layanan PST
              </div>
              <CardTitle class="text-2xl font-semibold tracking-[-0.02em]">Nilai Layanan Kami</CardTitle>
              <CardDescription>
                Bagaimana pengalaman Anda dengan layanan dari <strong>{adminName}</strong>?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} class="space-y-6" aria-describedby={error() ? 'rating-error' : undefined}>
                <div>
                  <div id="rating-label" class="mb-3 block text-center text-sm font-semibold text-[#2C1B12] dark:text-[#FFF7F0]">
                    Berikan Rating Anda
                  </div>
                  <div role="radiogroup" aria-labelledby="rating-label" class="flex justify-center gap-2 rounded-[1.5rem] border border-[#D97935]/35 bg-[#FFF4EA] px-3 py-4 dark:border-[#F79039]/35 dark:bg-[#2A1A12]">
                    <For each={[1, 2, 3, 4, 5]}>
                      {(value) => (
                        <button
                          type="button"
                          role="radio"
                          aria-checked={rating() === value}
                          onClick={() => handleStarClick(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(0)}
                          class="rounded-full p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-background dark:focus:ring-blue-400"
                          aria-label={`${value} bintang`}
                        >
                          <Star
                            class={`h-10 w-10 ${
                              value <= (hoverRating() || rating())
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-[#6F5848] dark:text-[#D6BCA8]'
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
                  <label for="service-feedback" class="mb-2 block text-sm font-semibold text-[#2C1B12] dark:text-[#FFF7F0]">
                    Saran & Masukan <span class="text-[#6F5848] dark:text-[#D6BCA8]">(Opsional)</span>
                  </label>
                  <textarea
                    id="service-feedback"
                    value={feedback()}
                    onInput={(e) => setFeedback(e.currentTarget.value)}
                    class="min-h-[112px] w-full rounded-[1.25rem] border border-[#D97935]/45 bg-white px-4 py-3 text-sm font-medium text-[#2C1B12] shadow-inner shadow-orange-950/5 outline-none transition placeholder:text-[#6F5848] focus:border-blue-600 focus:ring-4 focus:ring-blue-600/25 dark:border-[#F79039]/40 dark:bg-[#1A120E] dark:text-[#FFF7F0] dark:placeholder:text-[#D6BCA8] dark:focus:border-blue-400 dark:focus:ring-blue-400/25"
                    placeholder="Bagikan pengalaman Anda atau saran untuk perbaikan layanan..."
                    maxLength={500}
                  />
                  <p class="mt-1 text-xs text-[#6F5848] dark:text-[#D6BCA8]">
                    {feedback().length}/500 karakter
                  </p>
                </div>

                <Show when={error()}>
                  <div id="rating-error" role="alert" class="rounded-2xl border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                    {error()}
                  </div>
                </Show>

                <div>
                  <Button type="submit" class="w-full" disabled={submitting()}>
                    <Send class="mr-2 h-4 w-4" />
                    {submitting() ? 'Mengirim...' : 'Kirim Rating'}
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
