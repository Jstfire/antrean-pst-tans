import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { ArrowLeft, Check, Moon, Palette, Sparkles, Sun } from 'lucide-solid';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import { APP_NAME, ORG_NAME, APP_SHORT } from '~/lib/constants';

const colorTokens = [
  { name: 'Primary', className: 'bg-primary text-primary-foreground', note: 'Aksi utama dan status aktif' },
  { name: 'Accent', className: 'bg-accent text-accent-foreground', note: 'Penanda perhatian dan aksen BPS' },
  { name: 'Surface', className: 'bg-card text-card-foreground text-foreground border border-input', note: 'Kartu dan panel konten' },
  { name: 'Muted', className: 'bg-muted text-muted-foreground border border-input', note: 'Latar area sekunder' },
] as const;

const badgeItems = [
  { label: 'Menunggu', className: 'bg-yellow-50 text-yellow-800 ring-yellow-600/20' },
  { label: 'Dilayani', className: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
  { label: 'Selesai', className: 'bg-green-50 text-green-700 ring-green-600/20' },
  { label: 'Dibatalkan', className: 'bg-red-50 text-red-700 ring-red-600/20' },
] as const;

export default function UIShowcasePage() {
  const [toast, setToast] = createSignal<string | null>(null);
  const [themeName, setThemeName] = createSignal('Light');
  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string) => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast(message);
    toastTimer = window.setTimeout(() => setToast(null), 2600);
  };

  onMount(() => {
    const updateTheme = () => setThemeName(document.documentElement.classList.contains('dark') ? 'Dark' : 'Light');
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  });

  return (
    <>
      <Title>UI Showcase - {APP_SHORT}</Title>
      <div class="space-y-8 p-4">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <a href="/dashboard" class="mb-3 inline-flex items-center text-sm font-medium text-primary hover:opacity-80">
              <ArrowLeft class="mr-1 h-4 w-4" />
              Kembali ke Dashboard
            </a>
            <h1 class="text-2xl font-semibold text-foreground md:text-3xl">UI Showcase</h1>
            <p class="mt-1 text-muted-foreground">Demonstrasi komponen UI dengan tema baru</p>
          </div>
          <div class="inline-flex items-center gap-2 rounded-lg border border-input bg-card text-card-foreground px-3 py-2 text-sm text-muted-foreground shadow-sm">
            <Show when={themeName() === 'Dark'} fallback={<Sun class="h-4 w-4 text-accent" />}>
              <Moon class="h-4 w-4 text-primary" />
            </Show>
            Tema aktif: <span class="font-semibold text-foreground">{themeName()}</span>
          </div>
        </div>

        <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <For each={colorTokens}>{(token) => (
            <Card class="border-input bg-card text-card-foreground shadow-sm">
              <CardContent class="p-5">
                <div class={`flex h-20 items-end rounded-lg p-3 shadow-inner ${token.className}`}>
                  <span class="text-sm font-semibold">{token.name}</span>
                </div>
                <p class="mt-3 text-sm font-medium text-foreground">{token.name}</p>
                <p class="text-xs text-muted-foreground">{token.note}</p>
              </CardContent>
            </Card>
          )}</For>
        </section>

        <section class="grid gap-6 lg:grid-cols-3">
          <Card class="border-input bg-card text-card-foreground shadow-sm">
            <CardHeader>
              <div class="flex items-center gap-2">
                <Sparkles class="h-5 w-5 text-primary" />
                <CardTitle>Tombol-tombol</CardTitle>
              </div>
              <CardDescription>Berbagai variasi tombol</CardDescription>
            </CardHeader>
            <CardContent class="space-y-4">
              <div class="flex flex-wrap gap-3">
                <Button onClick={() => showToast('Tombol primary diklik!')}>Primary</Button>
                <Button variant="secondary" onClick={() => showToast('Tombol secondary diklik!')}>Secondary</Button>
                <Button variant="destructive" onClick={() => showToast('Tombol destructive diklik!')}>Destructive</Button>
                <Button variant="outline" onClick={() => showToast('Tombol outline diklik!')}>Outline</Button>
              </div>
            </CardContent>
          </Card>

          <Card class="border-input bg-card text-card-foreground shadow-sm">
            <CardHeader>
              <div class="flex items-center gap-2">
                <Palette class="h-5 w-5 text-primary" />
                <CardTitle>Form Elements</CardTitle>
              </div>
              <CardDescription>Komponen untuk pengisian data</CardDescription>
            </CardHeader>
            <CardContent class="space-y-4">
              <div class="space-y-2">
                <label for="showcase-email" class="text-sm font-medium text-foreground">Email</label>
                <Input id="showcase-email" type="email" placeholder="nama@example.com" />
              </div>
              <label class="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" class="h-4 w-4 rounded border-[#D97935]/55 bg-[#FFF8F1] text-[#B85620] accent-[#8E3B12] shadow-inner shadow-orange-950/5 focus:ring-2 focus:ring-[#D97935]/35 dark:border-[#F79039]/40 dark:bg-[#1A120E] dark:text-[#F6C39C] dark:accent-[#D4A373]" />
                Saya setuju dengan syarat dan ketentuan
              </label>
            </CardContent>
          </Card>

          <Card class="border-input bg-card text-card-foreground shadow-sm">
            <CardHeader>
              <div class="flex items-center gap-2">
                <Check class="h-5 w-5 text-primary" />
                <CardTitle>Badges & UI Elements</CardTitle>
              </div>
              <CardDescription>Elemen pendukung UI lainnya</CardDescription>
            </CardHeader>
            <CardContent class="space-y-4">
              <div class="flex flex-wrap gap-2">
                <Badge>Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <For each={badgeItems}>{(item) => (
                  <span class={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset ${item.className}`}>{item.label}</span>
                )}</For>
              </div>
            </CardContent>
          </Card>
        </section>

        <footer class="border-t border-input pt-6 text-center text-sm text-muted-foreground">
          {APP_NAME} {ORG_NAME} © 2025
        </footer>

        <Show when={toast()}>
          <div class="fixed bottom-4 right-4 z-50 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg">
            {toast()}
          </div>
        </Show>
      </div>
    </>
  );
}
