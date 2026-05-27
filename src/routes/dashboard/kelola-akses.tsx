import { createEffect, createMemo, createSignal, For, onCleanup, Show, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Info, Shield, UserCog } from 'lucide-solid';
import type { ColumnDef } from '@tanstack/solid-table';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { DataTable } from '~/components/ui/data-table';
import { useAuth } from '~/lib/auth-context';
import { getUsers, getAvailableRolesProxy, updateRoleAccessProxy, type EmployeeInfo } from '~/server/api/users';
import type { Role } from '~/lib/auth';
import { APP_SHORT } from '~/lib/constants';

interface UserRoleRow {
  username: string;
  roles: Role[];
  employee: EmployeeInfo | null;
}

interface RoleOption {
  code: Role;
  name: string;
  description: string | null;
}

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

const UsersPage: Component = () => {
  const auth = useAuth();
  const [toast, setToast] = createSignal<ToastState | null>(null);
  const [newUsername, setNewUsername] = createSignal('');
  const [selectedRoles, setSelectedRoles] = createSignal<Role[]>(['ADMIN']);
  const [submitting, setSubmitting] = createSignal(false);

  const [users, setUsers] = createSignal<UserRoleRow[]>([]);
  const [availableRoles, setAvailableRoles] = createSignal<RoleOption[]>([]);
  const [usersLoading, setUsersLoading] = createSignal(true);
  const [, setRolesLoading] = createSignal(true);
  const [initialLoadDone, setInitialLoadDone] = createSignal(false);
  const [infoTarget, setInfoTarget] = createSignal<UserRoleRow | null>(null);
  const [editTarget, setEditTarget] = createSignal<UserRoleRow | null>(null);

  const withTimeout = async <T,>(promise: Promise<T>, message: string, timeoutMs = 12000): Promise<T> => {
    let timer: number | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
        }),
      ]);
    } finally {
      if (timer !== undefined) window.clearTimeout(timer);
    }
  };

  const loadUsers = async () => {
    setUsersLoading(true);
    try {
      const result = await withTimeout(getUsers(), 'Daftar admin terlalu lama dimuat');
      if (!result.success) {
        showToast(result.error.message, 'error');
        setUsers([]);
        return;
      }
      setUsers(result.data);
    } catch {
      showToast('Gagal memuat daftar admin. Silakan muat ulang halaman.', 'error');
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadRoles = async () => {
    setRolesLoading(true);
    try {
      const result = await withTimeout(getAvailableRolesProxy(), 'Daftar role terlalu lama dimuat');
      if (!result.success) {
        showToast(result.error.message, 'error');
        setAvailableRoles([]);
        return;
      }
      setAvailableRoles(result.data);
    } catch {
      showToast('Gagal memuat daftar role admin.', 'error');
      setAvailableRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  createEffect(() => {
    if (auth.isLoading) return;
    if (initialLoadDone()) return;
    if (auth.user?.role === 'SUPERADMIN') {
      setInitialLoadDone(true);
      void loadUsers();
      void loadRoles();
      return;
    }
    setUsersLoading(false);
    setRolesLoading(false);
  });

  let toastTimer: number | undefined;

  onCleanup(() => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  });

  const showToast = (message: string, type: ToastState['type']) => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    setToast({ message, type });
    toastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const selectRole = (role: Role) => setSelectedRoles([role]);

  const saveAccess = async (): Promise<boolean> => {
    const username = newUsername().trim();
    if (!username) return false;

    setSubmitting(true);
    const result = await updateRoleAccessProxy(username, selectedRoles(), Boolean(editTarget()));
    setSubmitting(false);

    if (!result.success) {
      showToast(result.error.message, 'error');
      return false;
    }

    showToast('Akses pengguna berhasil disimpan', 'success');
    setNewUsername('');
    setSelectedRoles(['ADMIN']);
    void loadUsers();
    return true;
  };

  const openRoleEditor = (row: UserRoleRow) => {
    setEditTarget(row);
    setNewUsername(row.username);
    setSelectedRoles(row.roles.length > 0 ? row.roles : ['ADMIN']);
  };

  const closeRoleEditor = () => {
    setEditTarget(null);
    setNewUsername('');
    setSelectedRoles(['ADMIN']);
  };

  const employeeName = (row: UserRoleRow) => row.employee?.name?.trim() || null;
  const employeeFallback = 'Belum terdeteksi dari DB induk';

  const employeeInitials = (name?: string | null) => {
    const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] ?? 'P').toUpperCase();
  };

  const columns = createMemo((): ColumnDef<UserRoleRow, unknown>[] => [
    {
      accessorKey: 'username',
      header: 'Username',
      enableSorting: true,
      cell: (info) => {
        const row = info.row.original;
        return (
          <div class="min-w-[12rem] max-w-[22rem] space-y-0.5">
            <p class="break-words text-sm font-semibold text-foreground">{row.username}</p>
          </div>
        );
      },
    },
    {
      id: 'employee',
      header: 'Nama Pegawai',
      enableSorting: false,
      cell: (info) => {
        const row = info.row.original;
        const emp = row.employee;
        const nama = emp?.name?.trim() || employeeFallback;
        return (
          <div class="min-w-[16rem] max-w-[24rem]">
            <p class="break-words text-sm font-medium text-foreground">{nama}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'roles',
      header: 'Role',
      enableSorting: false,
      cell: (info) => (
        <div class="flex flex-wrap gap-1.5">
          <For each={info.row.original.roles}>{(role) => (
            <Badge variant={role === 'SUPERADMIN' ? 'default' : role === 'VIEWER' ? 'outline' : 'secondary'}>{role}</Badge>
          )}</For>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Aksi',
      enableSorting: false,
      cell: (info) => {
        const row = info.row.original;
        return (
          <div class="flex flex-wrap items-center justify-end gap-2">
            <Button variant="outline" size="sm" class="min-h-9 gap-1.5" onClick={() => setInfoTarget(row)}>
              <Info class="h-4 w-4" />
              Info Pegawai
            </Button>
            <Button variant="outline" size="sm" class="min-h-9 gap-1.5" disabled={submitting()} onClick={() => openRoleEditor(row)}>
              <Shield class="h-4 w-4 text-orange-600 dark:text-orange-400" />
              Ubah Role
            </Button>
          </div>
        );
      },
    },
  ]);

  return (
    <>
      <Title>Kelola Akses - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      <section class="relative overflow-hidden rounded-[1.75rem] border border-white/75 bg-[radial-gradient(circle_at_18%_14%,rgba(247,144,57,0.22),transparent_22rem),linear-gradient(135deg,rgba(255,255,255,0.86),rgba(255,247,239,0.72))] p-5 shadow-[0_26px_80px_-54px_rgba(92,44,12,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(41,24,13,0.76),rgba(20,14,10,0.82))] sm:p-6">
        <p class="mb-3 inline-flex rounded-full border border-[#F0C6A4] bg-white/62 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4E1E] backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F6C39C]">Access Control</p>
        <h2 class="text-[2.25rem] font-semibold leading-none tracking-[-0.06em] text-[#2C1B12] dark:text-[#FFF5EC] sm:text-[3rem]">Kelola Akses</h2>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-[#765541] dark:text-[#D9B79E]">
          Kelola akses pengguna sistem berdasarkan username akun induk. Setiap user hanya boleh memiliki satu role aktif.
        </p>
      </section>

      <Show
        when={!auth.isLoading && auth.user?.role === 'SUPERADMIN'}
        fallback={
          <div class="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 shadow-sm dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-300">
            <div class="space-y-1">
              <p class="font-semibold">Akses terbatas</p>
              <p>Fitur kelola akses hanya tersedia untuk SUPERADMIN.</p>
            </div>
          </div>
        }
      >
        <div class="rounded-[1.4rem] border border-white/70 bg-white/78 p-5 text-card-foreground shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
          <div class="mb-3 flex items-center gap-2">
            <Shield class="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <h3 class="text-base font-medium text-foreground">Tambah Akses Pengguna</h3>
          </div>

          <div class="space-y-4">
            <div>
              <label for="admin-access-username" class="mb-1 block text-sm font-medium text-foreground">Username</label>
              <input
                id="admin-access-username"
                value={newUsername()}
                onInput={(event) => setNewUsername(event.currentTarget.value)}
                placeholder="Masukkan username"
                class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-1"
              />
            </div>

            <div>
              <div id="role-access-label" class="mb-2 block text-sm font-medium text-foreground">Role Akses</div>
              <div class="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="role-access-label">
                <For each={availableRoles() ?? []}>
                  {(role) => {
                    const checked = () => selectedRoles().includes(role.code);
                    return (
                      <label class="group flex cursor-pointer items-start gap-3 rounded-[1rem] border border-[#EBC7A8]/70 bg-white/72 p-3 shadow-[0_10px_32px_-28px_rgba(92,44,12,0.65)] transition-all hover:border-[#D9874A]/70 hover:bg-[#FFF4EA]/80 dark:border-white/10 dark:bg-white/[0.045] dark:hover:border-[#F6C39C]/45 dark:hover:bg-white/[0.075]">
                        <input
                          type="radio"
                          name="new-role-access"
                          aria-labelledby={`role-${role.code}-name`}
                          checked={checked()}
                          onChange={() => selectRole(role.code)}
                          class="peer sr-only"
                        />
                        <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#D8A37A]/80 bg-[#FFF8F0] shadow-inner shadow-white/70 transition-all peer-checked:border-[#C96B2C] peer-checked:bg-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#C96B2C] dark:border-white/15 dark:bg-white/[0.06] dark:shadow-none dark:peer-checked:border-[#F6C39C] dark:peer-checked:bg-white/[0.08]">
                          <span class="h-2.5 w-2.5 rounded-full bg-transparent transition-all peer-checked:bg-gradient-to-br peer-checked:from-[#E78A42] peer-checked:to-[#B8551F] dark:peer-checked:from-[#F6A15C] dark:peer-checked:to-[#C96B2C]" />
                        </span>
                        <div>
                          <div id={`role-${role.code}-name`} class="text-sm font-semibold text-foreground">{role.name}</div>
                          <div class="text-xs text-muted-foreground">{role.description}</div>
                        </div>
                      </label>
                    );
                  }}
                </For>
              </div>
            </div>

            <div class="flex justify-end">
              <Button class="w-full sm:w-auto" onClick={saveAccess} disabled={submitting() || !newUsername().trim()}>
                {submitting() ? 'Menyimpan...' : 'Simpan Akses'}
              </Button>
            </div>
          </div>
        </div>

        <div class="rounded-[1.4rem] border border-white/70 bg-white/78 p-5 text-card-foreground shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
          <div class="mb-3 flex items-center gap-2">
            <UserCog class="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <h3 class="text-base font-medium text-foreground">Daftar Akses Pengguna</h3>
          </div>

          <DataTable
            data={users() ?? []}
            columns={columns()}
            loading={usersLoading()}
            enableSearch
            enableFilters={false}
            enableSorting
            enablePagination
            enableColumnVisibility
            searchPlaceholder="Cari username atau nama pegawai..."
            emptyMessage="Belum ada data akses admin saat ini."
          />
        </div>
      </Show>

      <Show when={infoTarget()}>
        {(target) => (
          <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Info pegawai admin">
            <div class="w-full max-w-lg rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl">
              <div class="mb-4 flex items-start gap-3">
                <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                  <span class="text-lg font-semibold">{employeeInitials(employeeName(target()))}</span>
                </div>
                <div>
                  <h3 class="text-base font-semibold text-foreground">{target().username}</h3>
                  <p class="text-sm text-muted-foreground">{employeeName(target()) ?? 'Nama pegawai belum terdeteksi dari DB induk.'}</p>
                </div>
              </div>

              <div class="space-y-2.5 rounded-lg border border-border bg-muted/40 p-4 text-sm">
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Username</span>
                  <span class="break-words text-foreground">{target().username}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Nama Pegawai</span>
                  <span class="break-words text-foreground">{employeeName(target()) ?? <span class="italic text-muted-foreground">Belum terdeteksi</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">NIP</span>
                  <span class="break-words text-foreground">{target().employee?.nip ?? <span class="italic text-muted-foreground">Belum tersedia</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Jabatan</span>
                  <span class="break-words text-foreground">{target().employee?.position ?? <span class="italic text-muted-foreground">Belum tersedia</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Pangkat/Golongan</span>
                  <span class="break-words text-foreground">{target().employee?.pangkat ?? <span class="italic text-muted-foreground">Belum tersedia</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status Pegawai</span>
                  <span class="break-words text-foreground">{target().employee?.status ?? <span class="italic text-muted-foreground">Belum tersedia</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Jenis Kelamin</span>
                  <span class="break-words text-foreground">{target().employee?.gender ?? <span class="italic text-muted-foreground">Belum tersedia</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Pendidikan</span>
                  <span class="break-words text-foreground">{target().employee?.education ?? <span class="italic text-muted-foreground">Belum tersedia</span>}</span>
                </div>
                <div class="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-2">
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Role Sistem</span>
                  <div class="flex flex-wrap gap-1.5">
                    <For each={target().roles}>{(role) => (
                      <Badge variant={role === 'SUPERADMIN' ? 'default' : role === 'VIEWER' ? 'outline' : 'secondary'}>{role}</Badge>
                    )}</For>
                  </div>
                </div>
              </div>

              <div class="mt-4 flex justify-end">
                <Button variant="outline" class="min-h-10" onClick={() => setInfoTarget(null)}>Tutup</Button>
              </div>
            </div>
          </div>
        )}
      </Show>

      <Show when={editTarget()}>
        {(target) => (
          <div class="fixed inset-0 z-50 flex items-center justify-center bg-[#1B130D]/70 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Ubah role admin">
            <div class="w-full max-w-lg rounded-[1.35rem] border border-[#EED5C2] bg-[#FFFCF8] p-5 text-[#2C1B12] shadow-[0_22px_60px_-32px_rgba(36,24,16,0.72)] backdrop-blur-xl dark:border-white/10 dark:bg-[#1F1611] dark:text-[#FFF1E6]">
              <h3 class="text-base font-semibold text-[#2C1B12] dark:text-[#FFF1E6]">Ubah Role Pengguna</h3>
              <p class="mt-2 text-sm text-[#765541] dark:text-[#D9B79E]">Pilih satu role aktif untuk pengguna ini. User tidak bisa memiliki lebih dari satu role.</p>
              <div class="mt-3 rounded-[1rem] border border-[#EBC7A8]/70 bg-white/72 p-3 text-sm text-[#765541] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#D9B79E]">
                <p><span class="font-medium text-foreground">Username: </span>{target().username}</p>
                <p class="break-words"><span class="font-medium text-foreground">Nama: </span>{employeeName(target()) ?? employeeFallback}</p>
              </div>
              <div class="mt-4">
                <div id="edit-role-access-label" class="mb-2 block text-sm font-medium text-[#2C1B12] dark:text-[#FFF1E6]">Role Akses</div>
                <div class="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="edit-role-access-label">
                  <For each={availableRoles() ?? []}>
                    {(role) => {
                      const checked = () => selectedRoles().includes(role.code);
                      return (
                        <label class="group flex cursor-pointer items-start gap-3 rounded-[1rem] border border-[#EBC7A8]/70 bg-white/82 p-3 shadow-[0_10px_32px_-28px_rgba(92,44,12,0.65)] transition-all hover:border-[#D9874A]/70 hover:bg-[#FFF4EA] dark:border-white/10 dark:bg-white/[0.06] dark:hover:border-[#F6C39C]/45 dark:hover:bg-white/[0.09]">
                          <input
                            type="radio"
                            name="edit-role-access"
                            aria-labelledby={`edit-role-${role.code}-name`}
                            checked={checked()}
                            onChange={() => selectRole(role.code)}
                            class="peer sr-only"
                          />
                          <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#D8A37A]/80 bg-[#FFF8F0] shadow-inner shadow-white/70 transition-all peer-checked:border-[#C96B2C] peer-checked:bg-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#C96B2C] dark:border-white/15 dark:bg-white/[0.08] dark:shadow-none dark:peer-checked:border-[#F6C39C] dark:peer-checked:bg-white/[0.08]">
                            <span class="h-2.5 w-2.5 rounded-full bg-transparent transition-all peer-checked:bg-gradient-to-br peer-checked:from-[#E78A42] peer-checked:to-[#B8551F] dark:peer-checked:from-[#F6A15C] dark:peer-checked:to-[#C96B2C]" />
                          </span>
                          <div>
                            <div id={`edit-role-${role.code}-name`} class="text-sm font-semibold text-[#2C1B12] dark:text-[#FFF1E6]">{role.name}</div>
                            <div class="text-xs text-[#765541] dark:text-[#D9B79E]">{role.description}</div>
                          </div>
                        </label>
                      );
                    }}
                  </For>
                </div>
              </div>
              <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" class="min-h-10" onClick={closeRoleEditor}>Batal</Button>
                <Button class="min-h-10 gap-1.5" disabled={submitting() || selectedRoles().length === 0} onClick={async () => {
                  if (await saveAccess()) setEditTarget(null);
                }}>
                  <Shield class="h-4 w-4" />
                  {submitting() ? 'Menyimpan...' : 'Simpan Role'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Show>

      <Show when={toast()}>
        {(currentToast) => (
          <div
            role="alert"
            class={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-3 text-sm font-medium shadow-lg ${
              currentToast().type === 'success' ? 'bg-green-600 text-white dark:bg-green-500' : 'bg-red-600 text-white dark:bg-red-500'
            }`}
          >
            {currentToast().message}
          </div>
        )}
      </Show>
      </div>
    </>
  );
};

export default UsersPage;
