import { createMemo, createSignal, onCleanup, onMount, Show, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import type { ColumnDef } from '@tanstack/solid-table';
import { format } from 'date-fns';
import { Pencil, Plus, Power, PowerOff, Trash2 } from 'lucide-solid';
import { Button } from '~/components/ui/button';
import { APP_SHORT } from '~/lib/constants';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '~/components/ui/card';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
} from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import { DataTable } from '~/components/ui/data-table';
import { useAuth } from '~/lib/auth-context';
import { createService, deleteService, getServices, updateService } from '~/server/api/services';

type ServiceStatus = 'ACTIVE' | 'INACTIVE';

interface ServiceRow {
  id: string;
  name: string;
  status: ServiceStatus;
  queueCount: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

interface ServiceFormState {
  name: string;
  status: ServiceStatus;
}

const emptyForm = (): ServiceFormState => ({ name: '', status: 'ACTIVE' });

const ServicesPage: Component = () => {
  const auth = useAuth();
  const [toast, setToast] = createSignal<ToastState | null>(null);
  const [createOpen, setCreateOpen] = createSignal(false);
  const [editOpen, setEditOpen] = createSignal(false);
  const [deleteOpen, setDeleteOpen] = createSignal(false);
  const [submitting, setSubmitting] = createSignal(false);
  const [selectedService, setSelectedService] = createSignal<ServiceRow | null>(null);
  const [form, setForm] = createSignal<ServiceFormState>(emptyForm());
  const [services, setServices] = createSignal<ServiceRow[]>([]);
  const [servicesLoading, setServicesLoading] = createSignal(true);

  const isSuperadmin = () => auth.user?.role === 'SUPERADMIN';

  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: ToastState['type']) => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const loadServices = async () => {
    setServicesLoading(true);
    const result = await getServices();
    if (result.success) setServices(result.data);
    else showToast(result.error.message, 'error');
    setServicesLoading(false);
  };

  onMount(() => {
    void loadServices();
  });

  const updateForm = <K extends keyof ServiceFormState>(key: K, value: ServiceFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => setForm(emptyForm());

  const openCreateDialog = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEditDialog = (service: ServiceRow) => {
    setSelectedService(service);
    setForm({ name: service.name, status: service.status });
    setEditOpen(true);
  };

  const openDeleteDialog = (service: ServiceRow) => {
    setSelectedService(service);
    setDeleteOpen(true);
  };

  const handleCreate = async () => {
    if (!form().name.trim()) return showToast('Nama layanan tidak boleh kosong', 'error');
    setSubmitting(true);
    const result = await createService(form().name.trim());
    setSubmitting(false);
    if (!result.success) return showToast(result.error.message, 'error');
    showToast('Layanan berhasil ditambahkan', 'success');
    setCreateOpen(false);
    resetForm();
    void loadServices();
  };

  const handleEdit = async () => {
    const service = selectedService();
    if (!service) return;
    if (!form().name.trim()) return showToast('Nama layanan tidak boleh kosong', 'error');
    setSubmitting(true);
    const result = await updateService(service.id, { name: form().name.trim(), status: form().status });
    setSubmitting(false);
    if (!result.success) return showToast(result.error.message, 'error');
    showToast('Layanan berhasil diperbarui', 'success');
    setEditOpen(false);
    setSelectedService(null);
    resetForm();
    void loadServices();
  };

  const handleDelete = async () => {
    const service = selectedService();
    if (!service) return;
    setSubmitting(true);
    const result = await deleteService(service.id);
    setSubmitting(false);
    if (!result.success) return showToast(result.error.message, 'error');
    showToast('Layanan berhasil dihapus', 'success');
    setDeleteOpen(false);
    setSelectedService(null);
    void loadServices();
  };

  const handleToggleStatus = async (service: ServiceRow) => {
    const nextStatus: ServiceStatus = service.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setSubmitting(true);
    const result = await updateService(service.id, { status: nextStatus });
    setSubmitting(false);
    if (!result.success) return showToast(result.error.message, 'error');
    showToast(`Layanan ${nextStatus === 'ACTIVE' ? 'diaktifkan' : 'dinonaktifkan'}`, 'success');
    void loadServices();
  };

  const statusLabel = (status: ServiceStatus) => (status === 'ACTIVE' ? 'Aktif' : 'Nonaktif');

  const serviceColumns = createMemo<ColumnDef<ServiceRow, unknown>[]>(() => [
    {
      accessorKey: 'name',
      header: 'Nama Layanan',
      cell: (info) => {
        const service = info.row.original;
        return <div><div class="font-medium text-foreground">{service.name}</div><div class="text-xs text-muted-foreground">{service.queueCount} antrean terkait</div></div>;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const service = info.row.original;
        return <Badge variant={service.status === 'ACTIVE' ? 'default' : 'secondary'}>{statusLabel(service.status)}</Badge>;
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Tgl Dibuat',
      cell: (info) => format(new Date(info.row.original.createdAt), 'dd/MM/yyyy'),
    },
    {
      id: 'actions',
      header: 'Aksi',
      enableSorting: false,
      cell: (info) => {
        const service = info.row.original;
        return <div class="flex justify-end gap-2"><Button variant="outline" size="icon" onClick={() => void handleToggleStatus(service)} title={`${service.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'} layanan`} aria-label={`${service.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'} layanan ${service.name}`} disabled={submitting()}>{service.status === 'ACTIVE' ? <PowerOff class="h-4 w-4 text-red-500" /> : <Power class="h-4 w-4 text-green-500" />}</Button><Button variant="outline" size="icon" onClick={() => openEditDialog(service)} aria-label={`Edit layanan ${service.name}`}><Pencil class="h-4 w-4" /></Button><Button variant="destructive" size="icon" onClick={() => openDeleteDialog(service)} aria-label={`Hapus layanan ${service.name}`}><Trash2 class="h-4 w-4" /></Button></div>;
      },
    },
  ]);

  return (
    <>
      <Title>Kelola Layanan - {APP_SHORT}</Title>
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
        when={!auth.isLoading && isSuperadmin()}
        fallback={
          <Show
            when={auth.isLoading}
            fallback={
              <div class="space-y-4 p-4">
                <div class="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 shadow-sm dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-300">
                  <div class="space-y-1">
                    <p class="font-medium">Akses Terbatas</p>
                    <p>Halaman ini hanya dapat diakses oleh SUPERADMIN.</p>
                  </div>
                </div>
              </div>
            }
          >
            <div class="space-y-4 p-4">
              <div class="rounded-md border bg-card text-card-foreground shadow-sm">
                <div class="space-y-2 px-5 py-5">
                  <div class="h-7 w-40 animate-pulse rounded bg-muted" />
                  <div class="h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
                </div>
                <div class="border-t px-5 py-10">
                  <div class="flex flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                    <div class="h-10 w-10 animate-pulse rounded-full bg-muted" />
                    <p class="text-sm">Memuat data layanan...</p>
                  </div>
                </div>
              </div>
            </div>
          </Show>
        }
      >
        <div class="mx-auto w-full max-w-7xl space-y-5 px-3 py-4 sm:px-5 lg:px-6">
          <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_14%,rgba(247,144,57,0.22),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
            <div class="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Service Catalog</p>
                <h1 class="text-[2.25rem] font-black leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Kelola Layanan</h1>
                <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">Kelola katalog layanan antrean, status aktif, dan relasi operasional yang digunakan pengunjung PST.</p>
              </div>
              <Button onClick={openCreateDialog}>
              <Plus class="mr-2 h-4 w-4" />
              Tambah Layanan
            </Button>
            </div>
          </section>

          <Card class="border border-white/70 bg-white/78 shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
            <CardHeader>
              <CardTitle class="text-base font-medium">Daftar Layanan</CardTitle>
              <CardDescription class="text-[0.8125rem] leading-relaxed">Daftar semua layanan yang tersedia di sistem antrean</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={services()}
                columns={serviceColumns()}
                loading={servicesLoading()}
                searchPlaceholder="Cari nama layanan..."
                emptyMessage="Tidak ada layanan saat ini"
                enableSearch
                enableFilters
                enableSorting
                enablePagination
                enableColumnVisibility
              />
            </CardContent>
          </Card>

          <DialogRoot open={createOpen()} onOpenChange={setCreateOpen}>
            <DialogContent class="sm:max-w-md">
              <DialogHeader>
                <DialogTitle class="text-base font-medium">Tambah Layanan Baru</DialogTitle>
                <DialogDescription class="text-[0.8125rem] leading-relaxed">Tambahkan layanan baru untuk antrean PST</DialogDescription>
              </DialogHeader>
              <div class="space-y-4 py-4">
                <div class="space-y-2">
                  <label for="service-name" class="text-sm font-medium text-foreground">Nama Layanan</label>
                  <Input id="service-name" placeholder="Contoh: Konsultasi, Permintaan Data, dll" value={form().name} onInput={(e) => updateForm('name', e.currentTarget.value)} />
                </div>
              </div>
              <DialogFooter>
                <DialogClose><Button variant="outline">Batal</Button></DialogClose>
                <Button onClick={handleCreate} disabled={submitting()}>{submitting() ? 'Menyimpan...' : 'Simpan'}</Button>
              </DialogFooter>
            </DialogContent>
          </DialogRoot>

          <DialogRoot open={editOpen()} onOpenChange={setEditOpen}>
            <DialogContent class="sm:max-w-md">
              <DialogHeader>
                <DialogTitle class="text-base font-medium">Edit Layanan</DialogTitle>
                <DialogDescription class="text-[0.8125rem] leading-relaxed">Perbarui informasi layanan</DialogDescription>
              </DialogHeader>
              <div class="space-y-4 py-4">
                <div class="space-y-2">
                  <label for="edit-service-name" class="text-sm font-medium text-foreground">Nama Layanan</label>
                  <Input id="edit-service-name" placeholder="Masukkan nama layanan" value={form().name} onInput={(e) => updateForm('name', e.currentTarget.value)} />
                </div>
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-foreground">Status Layanan</label>
                  <div class="flex items-center space-x-2">
                    <button type="button" onClick={() => updateForm('status', 'ACTIVE')} class={`rounded-md px-3 py-2 text-sm ${form().status === 'ACTIVE' ? 'bg-primary text-primary-foreground' : 'border border-input hover:bg-muted'}`}>Aktif</button>
                    <button type="button" onClick={() => updateForm('status', 'INACTIVE')} class={`rounded-md px-3 py-2 text-sm ${form().status === 'INACTIVE' ? 'bg-primary text-primary-foreground' : 'border border-input hover:bg-muted'}`}>Nonaktif</button>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <DialogClose><Button variant="outline">Batal</Button></DialogClose>
                <Button onClick={handleEdit} disabled={submitting()}>{submitting() ? 'Menyimpan...' : 'Simpan'}</Button>
              </DialogFooter>
            </DialogContent>
          </DialogRoot>

          <DialogRoot open={deleteOpen()} onOpenChange={setDeleteOpen}>
            <DialogContent class="sm:max-w-md">
              <DialogHeader>
                <DialogTitle class="text-base font-medium">Hapus Layanan</DialogTitle>
                <DialogDescription class="text-[0.8125rem] leading-relaxed">Apakah Anda yakin ingin menghapus layanan ini?</DialogDescription>
              </DialogHeader>
              <div class="py-4 text-foreground">
                <p>Layanan <strong>{selectedService()?.name}</strong> akan dihapus dari sistem. Tindakan ini tidak dapat dibatalkan.</p>
                <p class="mt-2 text-destructive">Perhatian: Layanan hanya dapat dihapus jika tidak memiliki antrean yang terkait.</p>
              </div>
              <DialogFooter>
                <DialogClose><Button variant="outline">Batal</Button></DialogClose>
                <Button variant="destructive" onClick={handleDelete} disabled={submitting()}>{submitting() ? 'Menghapus...' : 'Hapus'}</Button>
              </DialogFooter>
            </DialogContent>
          </DialogRoot>

          <Show when={toast()}>
            {(currentToast) => (
              <div role="alert" class={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-3 text-sm font-medium shadow-lg ${currentToast().type === 'success' ? 'bg-green-600 text-white dark:bg-green-500' : 'bg-red-600 text-white dark:bg-red-500'}`}>
                {currentToast().message}
              </div>
            )}
          </Show>
        </div>
      </Show>
    </>
  );
};

export default ServicesPage;
