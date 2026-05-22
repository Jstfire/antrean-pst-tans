import { createSignal, For, onCleanup, onMount, Show, type Component } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Shield, Trash2, UserCog } from 'lucide-solid';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { useAuth } from '~/lib/auth-context';
import { deleteUserAccess, getUsers, getAvailableRolesProxy, updateRoleAccessProxy } from '~/server/api/users';
import type { Role } from '~/lib/auth';
import { APP_SHORT } from '~/lib/constants';

interface UserRoleRow {
  username: string;
  roles: Role[];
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
  const [rolesLoading, setRolesLoading] = createSignal(true);

  const loadUsers = async () => {
    setUsersLoading(true);
    const result = await getUsers();
    if (!result.success) {
      showToast(result.error.message, 'error');
      setUsers([]);
      setUsersLoading(false);
      return;
    }
    setUsers(result.data);
    setUsersLoading(false);
  };

  const loadRoles = async () => {
    setRolesLoading(true);
    const result = await getAvailableRolesProxy();
    if (!result.success) {
      showToast(result.error.message, 'error');
      setAvailableRoles([]);
      setRolesLoading(false);
      return;
    }
    setAvailableRoles(result.data);
    setRolesLoading(false);
  };

  onMount(() => {
    if (auth.user?.role === 'SUPERADMIN') {
      void loadUsers();
      void loadRoles();
    }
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

  const toggleRole = (role: Role) => {
    setSelectedRoles((current) =>
      current.includes(role) ? current.filter((item) => item !== role) : [...current, role]
    );
  };

  const saveAccess = async () => {
    const username = newUsername().trim();
    if (!username) return;

    setSubmitting(true);
    const result = await updateRoleAccessProxy(username, selectedRoles());
    setSubmitting(false);

    if (!result.success) {
      showToast(result.error.message, 'error');
      return;
    }

    showToast('Akses pengguna berhasil disimpan', 'success');
    setNewUsername('');
    setSelectedRoles(['ADMIN']);
    void loadUsers();
  };

  const removeAccess = async (username: string) => {
    setSubmitting(true);
    const result = await deleteUserAccess(username);
    setSubmitting(false);

    if (!result.success) {
      showToast(result.error.message, 'error');
      return;
    }

    showToast('Akses pengguna berhasil dihapus', 'success');
    void loadUsers();
  };

  return (
    <>
      <Title>Kelola Admin - {APP_SHORT}</Title>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-card { background: white !important; }
          .border { border-color: #e5e7eb !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>
      <div class="space-y-5">
      <div class="flex flex-col gap-2">
        <h2 class="text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-foreground">Kelola Admin</h2>
        <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">
          Kelola akses admin sistem berdasarkan username dari database induk.
        </p>
      </div>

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
        <div class="rounded-md border border-input/80 bg-card text-card-foreground p-5 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <div class="mb-3 flex items-center gap-2">
            <Shield class="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <h3 class="text-base font-medium text-foreground">Tambah / Ubah Akses Admin</h3>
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
              <div class="grid gap-3 sm:grid-cols-2" role="group" aria-labelledby="role-access-label">
                <For each={availableRoles() ?? []}>
                  {(role) => {
                    const checked = () => selectedRoles().includes(role.code);
                    return (
                      <label class="flex cursor-pointer items-start gap-3 rounded-md border border-input bg-background p-3 hover:border-orange-200 hover:bg-orange-50/60 dark:hover:border-orange-500/40 dark:hover:bg-orange-950/20">
                        <input
                          type="checkbox"
                          aria-labelledby={`role-${role.code}-name`}
                          checked={checked()}
                          onChange={() => toggleRole(role.code)}
                          class="mt-1 h-4 w-4 rounded border-input text-orange-600 focus:ring-2 focus:ring-primary/30"
                        />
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
              <Button onClick={saveAccess} disabled={submitting() || !newUsername().trim()}>
                {submitting() ? 'Menyimpan...' : 'Simpan Akses'}
              </Button>
            </div>
          </div>
        </div>

        <div class="rounded-md border border-input/80 bg-card text-card-foreground p-5 shadow-[0_4px_12px_-8px_rgba(36,24,16,0.35)]">
          <div class="mb-3 flex items-center gap-2">
            <UserCog class="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <h3 class="text-base font-medium text-foreground">Daftar Admin</h3>
          </div>

          <div class="space-y-3">
            <Show when={!usersLoading()} fallback={<div class="text-sm text-muted-foreground">Memuat data akses...</div>}>
              <Show
                when={(users() ?? []).length > 0}
                fallback={<div class="text-sm text-muted-foreground">Belum ada data akses admin saat ini.</div>}
              >
                <For each={users() ?? []}>
                  {(user) => (
                    <div class="flex flex-col gap-3 rounded-md border border-input bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div class="text-sm font-semibold text-foreground">{user.username}</div>
                        <div class="mt-2 flex flex-wrap gap-2">
                          <For each={user.roles}>
                            {(role) => (
                              <Badge variant={role === 'SUPERADMIN' ? 'default' : 'secondary'}>{role}</Badge>
                            )}
                          </For>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => removeAccess(user.username)}
                        disabled={submitting()}
                        class="min-h-10"
                      >
                        <Trash2 class="mr-2 h-4 w-4 text-destructive" />
                        Hapus Akses
                      </Button>
                    </div>
                  )}
                </For>
              </Show>
            </Show>
          </div>
        </div>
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
