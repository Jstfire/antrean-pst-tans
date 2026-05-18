import { createSignal, createResource, Show, type Component } from 'solid-js';
import { type ColumnDef } from '@tanstack/solid-table';
import { DataTable } from '~/components/ui/data-table';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '~/components/ui/dialog';
import { getServices, createService, updateService, deleteService } from '~/server/api/services';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-solid';
import { format } from 'date-fns';

type ServiceStatus = 'ACTIVE' | 'INACTIVE';

interface ServiceRow {
  id: string;
  name: string;
  status: ServiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ServicesPage: Component = () => {
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [createOpen, setCreateOpen] = createSignal(false);
  const [editOpen, setEditOpen] = createSignal(false);
  const [deleteOpen, setDeleteOpen] = createSignal(false);
  const [selectedService, setSelectedService] = createSignal<ServiceRow | null>(null);
  const [loading, setLoading] = createSignal(false);

  // Form state
  const [formName, setFormName] = createSignal('');
  const [formStatus, setFormStatus] = createSignal<ServiceStatus>('ACTIVE');

  const [servicesData, { refetch }] = createResource(async () => {
    const result = await getServices();
    if (result.success) {
      return result.data;
    }
    return [];
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setFormName('');
    setFormStatus('ACTIVE');
  };

  const openCreate = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEdit = (service: ServiceRow) => {
    setSelectedService(service);
    setFormName(service.name);
    setFormStatus(service.status);
    setEditOpen(true);
  };

  const openDelete = (service: ServiceRow) => {
    setSelectedService(service);
    setDeleteOpen(true);
  };

  const handleCreate = async () => {
    setLoading(true);
    const result = await createService(formName());
    setLoading(false);

    if (result.success) {
      showToast('Layanan berhasil ditambahkan', 'success');
      setCreateOpen(false);
      resetForm();
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const handleEdit = async () => {
    const service = selectedService();
    if (!service) return;

    setLoading(true);
    const result = await updateService(service.id, {
      name: formName(),
      status: formStatus(),
    });
    setLoading(false);

    if (result.success) {
      showToast('Layanan berhasil diperbarui', 'success');
      setEditOpen(false);
      resetForm();
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const handleDelete = async () => {
    const service = selectedService();
    if (!service) return;

    setLoading(true);
    const result = await deleteService(service.id);
    setLoading(false);

    if (result.success) {
      showToast('Layanan berhasil dihapus', 'success');
      setDeleteOpen(false);
      setSelectedService(null);
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const handleToggleStatus = async (service: ServiceRow) => {
    const newStatus: ServiceStatus = service.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const result = await updateService(service.id, { status: newStatus });

    if (result.success) {
      showToast(`Layanan berhasil di${newStatus === 'ACTIVE' ? 'aktifkan' : 'nonaktifkan'}`, 'success');
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const columns: ColumnDef<ServiceRow, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Nama Layanan',
      cell: (info) => info.getValue() as string,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const status = info.getValue() as ServiceStatus;
        return (
          <Badge
            class={
              status === 'ACTIVE'
                ? 'border-transparent bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'border-transparent bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400'
            }
          >
            {status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Dibuat',
      cell: (info) => {
        const date = info.getValue() as Date;
        return format(new Date(date), 'dd/MM/yyyy HH:mm');
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      enableSorting: false,
      cell: (info) => {
        const service = info.row.original;
        return (
          <div class="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleToggleStatus(service)}
              aria-label={`Toggle status ${service.name}`}
              title={service.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
            >
              {service.status === 'ACTIVE' ? (
                <ToggleRight class="h-4 w-4 text-green-600" />
              ) : (
                <ToggleLeft class="h-4 w-4 text-gray-400" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEdit(service)}
              aria-label={`Edit ${service.name}`}
            >
              <Pencil class="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openDelete(service)}
              aria-label={`Hapus ${service.name}`}
            >
              <Trash2 class="h-4 w-4 text-red-500" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div class="space-y-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Manajemen Layanan
          </h2>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Kelola jenis layanan yang tersedia (SUPERADMIN)
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus class="mr-2 h-4 w-4" />
          Tambah Layanan
        </Button>
      </div>

      <DataTable
        data={servicesData() ?? []}
        columns={columns}
        loading={servicesData.loading}
        searchPlaceholder="Cari layanan..."
        enablePagination={true}
        enableSorting={true}
        emptyMessage="Belum ada layanan"
      />

      {/* Create Dialog */}
      <DialogRoot open={createOpen()} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Layanan</DialogTitle>
            <DialogDescription>Buat layanan baru untuk sistem antrean.</DialogDescription>
          </DialogHeader>
          <div class="space-y-4">
            <Input
              label="Nama Layanan"
              placeholder="Masukkan nama layanan"
              value={formName()}
              onInput={(e) => setFormName(e.currentTarget.value)}
            />
          </div>
          <DialogFooter>
            <DialogClose>
              <Button variant="outline" type="button">Batal</Button>
            </DialogClose>
            <Button onClick={handleCreate} disabled={loading() || !formName().trim()}>
              {loading() ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      {/* Edit Dialog */}
      <DialogRoot open={editOpen()} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Layanan</DialogTitle>
            <DialogDescription>Perbarui informasi layanan.</DialogDescription>
          </DialogHeader>
          <div class="space-y-4">
            <Input
              label="Nama Layanan"
              placeholder="Masukkan nama layanan"
              value={formName()}
              onInput={(e) => setFormName(e.currentTarget.value)}
            />
            <div class="flex flex-col gap-1.5">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
              <button
                type="button"
                onClick={() => setFormStatus(formStatus() === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')}
                class={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                  formStatus() === 'ACTIVE'
                    ? 'border-green-300 bg-green-50 text-green-700 dark:border-green-700 dark:bg-green-900/20 dark:text-green-400'
                    : 'border-gray-300 bg-gray-50 text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                }`}
              >
                {formStatus() === 'ACTIVE' ? (
                  <ToggleRight class="h-5 w-5" />
                ) : (
                  <ToggleLeft class="h-5 w-5" />
                )}
                {formStatus() === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          </div>
          <DialogFooter>
            <DialogClose>
              <Button variant="outline" type="button">Batal</Button>
            </DialogClose>
            <Button onClick={handleEdit} disabled={loading()}>
              {loading() ? 'Menyimpan...' : 'Perbarui'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      {/* Delete Confirmation Dialog */}
      <DialogRoot open={deleteOpen()} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Layanan</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus layanan <strong>{selectedService()?.name}</strong>?
              Jika layanan ini memiliki antrean terkait, penghapusan mungkin gagal.
              Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose as={Button} variant="outline">
              Batal
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={loading()}>
              {loading() ? 'Menghapus...' : 'Hapus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      {/* Toast Notification */}
      <Show when={toast()}>
        {(t) => (
          <div
            class={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
              t().type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {t().message}
          </div>
        )}
      </Show>
    </div>
  );
};

export default ServicesPage;
