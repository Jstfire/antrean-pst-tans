import { Title } from '@solidjs/meta';
import { createSignal, onMount, Show, For } from 'solid-js';
import { Video, Plus, Trash2, Edit, Eye, EyeOff, GripVertical } from 'lucide-solid';
import { getAllDisplayVideos, createDisplayVideo, updateDisplayVideo, deleteDisplayVideo } from '~/server/api/display-videos';
import { detectVideoMetadata } from '~/server/api/video-metadata';
import { APP_SHORT } from '~/lib/constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogRoot, DialogTitle } from '~/components/ui/dialog';
import { useAuth } from '~/lib/auth-context';

interface DisplayVideo {
  id: string;
  title: string;
  videoUrl: string;
  videoType: 'youtube' | 'google_drive';
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export default function VideoManagement() {
  const auth = useAuth();
  const [videos, setVideos] = createSignal<DisplayVideo[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [showAddForm, setShowAddForm] = createSignal(false);
  const [editingVideo, setEditingVideo] = createSignal<DisplayVideo | null>(null);
  const [deleteCandidate, setDeleteCandidate] = createSignal<DisplayVideo | null>(null);
  const [deleting, setDeleting] = createSignal(false);
  
  // Form state
  const [formTitle, setFormTitle] = createSignal('');
  const [formUrl, setFormUrl] = createSignal('');
  const [formType, setFormType] = createSignal<'youtube' | 'google_drive'>('youtube');
  const [formError, setFormError] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);
  const [fetchingTitle, setFetchingTitle] = createSignal(false);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const result = await getAllDisplayVideos();
      if (result.success) {
        setVideos(result.data);
      }
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    void fetchVideos();
  });

  const resetForm = () => {
    setFormTitle('');
    setFormUrl('');
    setFormType('youtube');
    setFormError('');
    setEditingVideo(null);
    setShowAddForm(false);
    setFetchingTitle(false);
  };

  const handleAutoFetchTitle = async () => {
    const url = formUrl().trim();
    if (!url) {
      setFormError('Masukkan URL video terlebih dahulu');
      return;
    }

    setFetchingTitle(true);
    setFormError('');

    try {
      const metadata = await detectVideoMetadata(url);
      if (metadata) {
        setFormTitle(metadata.title);
        setFormType(metadata.videoType);
      } else {
        setFormError('URL tidak valid atau tidak didukung');
      }
    } catch {
      setFormError('Gagal mendeteksi judul video');
    } finally {
      setFetchingTitle(false);
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const title = formTitle().trim();
      const url = formUrl().trim();

      if (!title || !url) {
        setFormError('Judul dan URL video wajib diisi');
        return;
      }

      const editing = editingVideo();
      if (editing) {
        const result = await updateDisplayVideo(editing.id, {
          title,
          videoUrl: url,
          videoType: formType(),
        });
        if (!result.success) {
          setFormError(result.error?.message || 'Gagal mengupdate video');
          return;
        }
      } else {
        const maxOrder = videos().reduce((max, v) => Math.max(max, v.displayOrder), 0);
        const result = await createDisplayVideo({
          title,
          videoUrl: url,
          videoType: formType(),
          displayOrder: maxOrder + 1,
        });
        if (!result.success) {
          setFormError(result.error?.message || 'Gagal menambahkan video');
          return;
        }
      }

      resetForm();
      void fetchVideos();
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (video: DisplayVideo) => {
    setEditingVideo(video);
    setFormTitle(video.title);
    setFormUrl(video.videoUrl);
    setFormType(video.videoType);
    setShowAddForm(true);
  };

  const handleToggleActive = async (video: DisplayVideo) => {
    const result = await updateDisplayVideo(video.id, {
      isActive: !video.isActive,
    });
    if (result.success) {
      void fetchVideos();
    }
  };

  const handleDelete = async () => {
    const video = deleteCandidate();
    if (!video) return;

    setDeleting(true);
    const result = await deleteDisplayVideo(video.id);
    setDeleting(false);

    if (result.success) {
      setDeleteCandidate(null);
      void fetchVideos();
    }
  };

  const isDashboardAdmin = () => auth.user?.role === 'SUPERADMIN' || auth.user?.role === 'ADMIN';
  const authReady = () => !auth.isLoading;

  return (
    <>
      <Title>Kelola Video - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="mx-auto w-full max-w-7xl space-y-5 px-3 py-4 sm:px-5 lg:px-6">
        <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_14%,rgba(247,144,57,0.22),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
        <div class="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div class="flex items-start gap-3">
            <span class="rounded-2xl border border-white/70 bg-white/62 p-3 text-[#A6531F] shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]"><Video class="h-6 w-6" /></span>
            <div>
              <p class="mb-2 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Display Media</p>
              <h1 class="text-[2.25rem] font-black leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Kelola Video</h1>
              <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">
                Kurasi video YouTube atau Google Drive yang tampil di layar antrean publik.
              </p>
            </div>
          </div>
          <Show when={authReady() && isDashboardAdmin()}>
            <Button onClick={() => setShowAddForm(!showAddForm())}>
              <Plus class="mr-2 h-4 w-4" />
              Tambah Video
            </Button>
          </Show>
        </div>
        </section>

        <Show when={authReady() && !isDashboardAdmin()}>
          <Card>
            <CardContent class="py-12 text-center">
              <p class="text-muted-foreground">
                Hanya petugas dashboard yang dapat mengelola video
              </p>
            </CardContent>
          </Card>
        </Show>

        <Show when={authReady() && isDashboardAdmin() && showAddForm()}>
          <Card>
            <CardHeader>
              <CardTitle>{editingVideo() ? 'Edit Video' : 'Tambah Video Baru'}</CardTitle>
              <CardDescription>
                Masukkan URL video dari YouTube atau Google Drive
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} class="space-y-4">
                <div>
                  <label for="video-title" class="mb-2 block text-sm font-medium">Judul Video</label>
                  <input
                    id="video-title"
                    type="text"
                    value={formTitle()}
                    onInput={(e) => setFormTitle(e.currentTarget.value)}
                    class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Contoh: Tutorial Penggunaan Sistem"
                    required
                  />
                </div>

                <div>
                  <div class="mb-2 block text-sm font-medium" id="video-type-label">Tipe Video</div>
                  <div class="flex gap-4" role="radiogroup" aria-labelledby="video-type-label">
                    <label class="flex items-center gap-2">
                      <input
                        type="radio"
                        name="videoType"
                        value="youtube"
                        checked={formType() === 'youtube'}
                        onChange={() => setFormType('youtube')}
                      />
                      <span class="text-sm">YouTube</span>
                    </label>
                    <label class="flex items-center gap-2">
                      <input
                        type="radio"
                        name="videoType"
                        value="google_drive"
                        checked={formType() === 'google_drive'}
                        onChange={() => setFormType('google_drive')}
                      />
                      <span class="text-sm">Google Drive</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label for="video-url" class="mb-2 block text-sm font-medium">URL Video</label>
                  <input
                    id="video-url"
                    type="url"
                    value={formUrl()}
                    onInput={(e) => setFormUrl(e.currentTarget.value)}
                    class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder={
                      formType() === 'youtube'
                        ? 'https://www.youtube.com/watch?v=...'
                        : 'https://drive.google.com/file/d/...'
                    }
                    required
                  />
                  <p class="mt-1 text-xs text-muted-foreground">
                    {formType() === 'youtube'
                      ? 'Contoh: https://www.youtube.com/watch?v=dQw4w9WgXcQ'
                      : 'Contoh: https://drive.google.com/file/d/1ABC.../view'}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    class="mt-2"
                    onClick={handleAutoFetchTitle}
                    disabled={fetchingTitle() || !formUrl().trim()}
                  >
                    {fetchingTitle() ? 'Mendeteksi...' : 'Auto-Deteksi Judul'}
                  </Button>
                </div>

                <Show when={formError()}>
                  <div class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {formError()}
                  </div>
                </Show>

                <div class="flex gap-2">
                  <Button type="submit" disabled={submitting()}>
                    {submitting() ? 'Menyimpan...' : editingVideo() ? 'Update' : 'Tambah'}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </Show>

        <Show when={authReady() && isDashboardAdmin()}>
          <Card>
            <CardHeader>
              <CardTitle>Daftar Video</CardTitle>
              <CardDescription>
                {videos().length} video terdaftar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Show
                when={!loading() && videos().length > 0}
                fallback={
                  <div class="py-12 text-center text-muted-foreground">
                    {loading() ? 'Memuat...' : 'Belum ada video'}
                  </div>
                }
              >
                <div class="space-y-3">
                  <For each={videos()}>
                    {(video) => (
                      <div class="flex items-center gap-3 rounded-lg border p-4">
                        <GripVertical class="h-5 w-5 text-muted-foreground" />
                        <div class="flex-1">
                          <div class="flex items-center gap-2">
                            <h3 class="font-medium">{video.title}</h3>
                            <Badge variant={video.isActive ? 'default' : 'secondary'}>
                              {video.isActive ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                            <Badge variant="outline">{video.videoType === 'youtube' ? 'YouTube' : 'Google Drive'}</Badge>
                          </div>
                          <p class="mt-1 text-xs text-muted-foreground">{video.videoUrl}</p>
                        </div>
                        <div class="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleActive(video)}
                            title={video.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          >
                            {video.isActive ? <EyeOff class="h-4 w-4" /> : <Eye class="h-4 w-4" />}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(video)} aria-label="Edit video">
                            <Edit class="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setDeleteCandidate(video)} aria-label={`Hapus video ${video.title}`}>
                            <Trash2 class="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </CardContent>
          </Card>
        </Show>

        <DialogRoot open={deleteCandidate() !== null} onOpenChange={(open) => !open && setDeleteCandidate(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hapus Video</DialogTitle>
              <DialogDescription>
                Video "{deleteCandidate()?.title}" akan dihapus dari daftar tampilan antrean. Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter class="flex-col-reverse sm:flex-row">
              <Button type="button" variant="outline" onClick={() => setDeleteCandidate(null)} disabled={deleting()}>
                Batal
              </Button>
              <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting()}>
                {deleting() ? 'Menghapus...' : 'Hapus Video'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </DialogRoot>
      </div>
    </>
  );
}
