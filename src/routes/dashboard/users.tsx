import { createSignal, createResource, Show, For, type Component } from 'solid-js';
import { type ColumnDef } from '@tanstack/solid-table';
import { DataTable } from '~/components/ui/data-table';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import { Select } from '~/components/ui/select';
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '~/components/ui/dialog';
import { getUsers, createUser, updateUser, deleteUser } from '~/server/api/users';
import { Plus, Pencil, Trash2 } from 'lucide-solid';
import { format } from 'date-fns';

interface UserRow {
  id: string;
  username: string;
  name: string;
  role: 'SUPERADMIN' | 'ADMIN';
  createdAt: Date;
  updatedAt: Date;
}

const roleOptions = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'SUPERADMIN', label: 'Super Admin' },
];

const UsersPage: Component = () => {
  const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [createOpen, setCreateOpen] = createSignal(false);
  const [editOpen, setEditOpen] = createSignal(false);
  const [deleteOpen, setDeleteOpen] = createSignal(false);
  const [selectedUser, setSelectedUser] = createSignal<UserRow | null>(null);
  const [loading, setLoading] = createSignal(false);

  // Form state
  const [formName, setFormName] = createSignal('');
  const [formUsername, setFormUsername] = createSignal('');
  const [formPassword, setFormPassword] = createSignal('');
  const [formRole, setFormRole] = createSignal<'ADMIN' | 'SUPERADMIN'>('ADMIN');

  const [usersData, { refetch }] = createResource(async () => {
    const result = await getUsers();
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
    setFormUsername('');
    setFormPassword('');
    setFormRole('ADMIN');
  };

  const openCreate = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEdit = (user: UserRow) => {
    setSelectedUser(user);
    setFormName(user.name);
    setFormUsername(user.username);
    setFormPassword('');
    setFormRole(user.role);
    setEditOpen(true);
  };

  const openDelete = (user: UserRow) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  const handleCreate = async () => {
    setLoading(true);
    const result = await createUser({
      name: formName(),
      username: formUsername(),
      password: formPassword(),
      role: formRole(),
    });
    setLoading(false);

    if (result.success) {
      showToast('Pengguna berhasil ditambahkan', 'success');
      setCreateOpen(false);
      resetForm();
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const handleEdit = async () => {
    const user = selectedUser();
    if (!user) return;

    setLoading(true);
    const updateData: { name?: string; username?: string; password?: string; role?: 'ADMIN' | 'SUPERADMIN' } = {
      name: formName(),
      username: formUsername(),
      role: formRole(),
    };
    if (formPassword()) {
      updateData.password = formPassword();
    }

    const result = await updateUser(user.id, updateData);
    setLoading(false);

    if (result.success) {
      showToast('Pengguna berhasil diperbarui', 'success');
      setEditOpen(false);
      resetForm();
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const handleDelete = async () => {
    const user = selectedUser();
    if (!user) return;

    setLoading(true);
    const result = await deleteUser(user.id);
    setLoading(false);

    if (result.success) {
      showToast('Pengguna berhasil dihapus', 'success');
      setDeleteOpen(false);
      setSelectedUser(null);
      void refetch();
    } else {
      showToast(result.error.message, 'error');
    }
  };

  const columns: ColumnDef<UserRow, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Nama',
      cell: (info) => info.getValue() as string,
    },
    {
      accessorKey: 'username',
      header: 'Username',
      cell: (info) => info.getValue() as string,
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: (info) => {
        const role = info.getValue() as string;
        return (
          <Badge variant={role === 'SUPERADMIN' ? 'default' : 'secondary'}>
            {role}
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
        const user = info.row.original;
        return (
          <div class="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEdit(user)}
              aria-label={`Edit ${user.name}`}
            >
              <Pencil class="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openDelete(user)}
              aria-label={`Hapus ${user.name}`}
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
            Manajemen Pengguna
          </h2>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Kelola pengguna sistem (SUPERADMIN)
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus class="mr-2 h-4 w-4" />
          Tambah Pengguna
        </Button>
      </div>

      <DataTable
        data={usersData() ?? []}
        columns={columns}
        loading={usersData.loading}
        searchPlaceholder="Cari pengguna..."
        enablePagination={true}
        enableSorting={true}
        emptyMessage="Belum ada pengguna"
      />

      {/* Create Dialog */}
      <DialogRoot open={createOpen()} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Pengguna</DialogTitle>
            <DialogDescription>Buat akun pengguna baru untuk sistem antrean.</DialogDescription>
          </DialogHeader>
          <div class="space-y-4">
            <Input
              label="Nama"
              placeholder="Nama lengkap"
              value={formName()}
              onInput={(e) => setFormName(e.currentTarget.value)}
            />
            <Input
              label="Username"
              placeholder="Username"
              value={formUsername()}
              onInput={(e) => setFormUsername(e.currentTarget.value)}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Password"
              value={formPassword()}
              onInput={(e) => setFormPassword(e.currentTarget.value)}
            />
            <Select
              label="Role"
              options={roleOptions}
              value={formRole()}
              onChange={(val) => setFormRole(val as 'ADMIN' | 'SUPERADMIN')}
            />
          </div>
          <DialogFooter>
            <DialogClose>
              <Button variant="outline" type="button">Batal</Button>
            </DialogClose>
            <Button onClick={handleCreate} disabled={loading()}>
              {loading() ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      {/* Edit Dialog */}
      <DialogRoot open={editOpen()} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Pengguna</DialogTitle>
            <DialogDescription>Perbarui informasi pengguna.</DialogDescription>
          </DialogHeader>
          <div class="space-y-4">
            <Input
              label="Nama"
              placeholder="Nama lengkap"
              value={formName()}
              onInput={(e) => setFormName(e.currentTarget.value)}
            />
            <Input
              label="Username"
              placeholder="Username"
              value={formUsername()}
              onInput={(e) => setFormUsername(e.currentTarget.value)}
            />
            <Input
              label="Password Baru (opsional)"
              type="password"
              placeholder="Kosongkan jika tidak ingin mengubah"
              value={formPassword()}
              onInput={(e) => setFormPassword(e.currentTarget.value)}
            />
            <Select
              label="Role"
              options={roleOptions}
              value={formRole()}
              onChange={(val) => setFormRole(val as 'ADMIN' | 'SUPERADMIN')}
            />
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
            <DialogTitle>Hapus Pengguna</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus pengguna <strong>{selectedUser()?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose>
              <Button variant="outline" type="button">Batal</Button>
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

export default UsersPage;
