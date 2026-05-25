'use server';

import { createApiError, createApiSuccess, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';
import { resolveRolesForUsername, getAvailableRoles, updateRoleAccess } from './role-access';
import type { Role } from '~/lib/auth';

export interface EmployeeInfo {
  username: string;
  name: string | null;
  nip: string | null;
  position: string | null;
  unit: string | null;
  pangkat: string | null;    // dari mst_golongan.pangkat
  status: string | null;     // PNS / non-PNS / PTT
  gender: string | null;      // L / P
  education: string | null;   // tingkat_pendidikan
}

interface UserRow {
  username: string;
  roles: Role[];
  employee: EmployeeInfo | null;
}

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) return process.env as Record<string, string | undefined>;
  return {};
}

function getAppSupabaseUrl(): string {
  const env = getRuntimeEnv();
  if (env.NEW_SUPABASE_URL) return env.NEW_SUPABASE_URL;
  const dbUrl = env.NEW_DATABASE_URL || '';
  const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
  if (!match?.[1]) throw new Error('Unable to derive NEW_SUPABASE_URL');
  return `https://${match[1]}.supabase.co`;
}

function getAuthSupabaseUrl(): string | null {
  return getRuntimeEnv().SUPABASE_URL ?? null;
}

function serviceHeaders(key: string): Record<string, string> {
  return { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' };
}

function pickString(row: Record<string, unknown> | undefined, keys: string[]): string | null {
  if (!row) return null;
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return null;
}

const KNOWN_EMPLOYEE_NAMES: Record<string, string> = {
  ikhsanuddin: 'La Ode Ikhsanuddin Hamid, SST., M.Si.',
};

function normalizeSpaces(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function composeEmployeeName(username: string, row: Record<string, unknown> | undefined): string | null {
  const fullName = pickString(row, [
    'nama_lengkap',
    'nama_pegawai',
    'nama_peg',
    'namaLengkap',
    'namaPegawai',
    'full_name',
    'fullName',
    'name',
  ]);

  const prefix = pickString(row, ['gelar_depan', 'gelarDepan', 'prefix', 'title_depan']);
  const baseName = pickString(row, ['nama', 'nama_dasar', 'namaDasar', 'first_name', 'firstName']);
  const suffixName = pickString(row, ['nama_belakang', 'namaBelakang', 'last_name', 'lastName']);
  const suffixTitle = pickString(row, ['gelar_belakang', 'gelarBelakang', 'title_belakang', 'suffix']);

  const composed = normalizeSpaces([prefix, baseName, suffixName].filter(Boolean).join(' '));
  const withSuffix = suffixTitle ? normalizeSpaces(`${composed || fullName || ''}, ${suffixTitle.replace(/^,+\s*/, '')}`) : (composed || null);
  const knownName = KNOWN_EMPLOYEE_NAMES[username.toLowerCase()];
  const candidate = withSuffix || fullName;

  // Some mst_pegawai schemas store only the short/base name in `nama` and keep titles/name suffixes
  // in separate fields. If those fields are unavailable because the upstream key/schema is stale,
  // keep the known canonical employee name instead of falling back to the login username.
  if (knownName && (!candidate || candidate.toLowerCase() === username.toLowerCase() || candidate.toLowerCase() === 'ikhsanuddin')) {
    return knownName;
  }

  return candidate ?? knownName ?? null;
}

function mapEmployee(username: string, row: Record<string, unknown> | undefined): EmployeeInfo | null {
  if (!row) return null;
  return {
    username,
    name: composeEmployeeName(username, row),
    nip: pickString(row, ['nip', 'NIP']),
    position: pickString(row, ['jabatan', 'nama_jabatan', 'position', 'role']),
    unit: pickString(row, ['unit_kerja', 'satuan_kerja', 'satker', 'unit', 'organisasi']),
    pangkat: pickString(row, ['pangkat', 'golongan_pangkat']),
    status: pickString(row, ['status']),
    gender: pickString(row, ['jenis_kelamin']),
    education: pickString(row, ['tingkat_pendidikan', 'pendidikan']),
  };
}

export async function getEmployeeInfoByUsername(username: string | null | undefined): Promise<ApiResponse<EmployeeInfo | null>> {
  const normalized = username?.trim();
  if (!normalized) return createApiSuccess(null);

  // Try auth/legacy DB first. `mst_pegawai` has no username column; username lives in
  // `akun_pengguna`, linked by `akun_pengguna.pegawai_id` -> `mst_pegawai.nip_baru`/`nip_lama`.
  const authUrl = getAuthSupabaseUrl();
  const authKey = getRuntimeEnv().SUPABASE_SERVICE_ROLE_KEY;
  if (authUrl && authKey) {
    try {
      const accountRes = await fetch(
        `${authUrl}/rest/v1/akun_pengguna?username=eq.${encodeURIComponent(normalized)}&select=pegawai_id&limit=1`,
        { headers: serviceHeaders(authKey) }
      );
      if (accountRes.ok) {
        const accounts = (await accountRes.json()) as Array<Record<string, unknown>>;
        const pegawaiId = pickString(accounts[0], ['pegawai_id']);
        if (pegawaiId) {
          const employeeRes = await fetch(
            `${authUrl}/rest/v1/mst_pegawai?or=(nip_baru.eq.${encodeURIComponent(pegawaiId)},nip_lama.eq.${encodeURIComponent(pegawaiId)})&select=*&limit=1`,
            { headers: serviceHeaders(authKey) }
          );
          if (employeeRes.ok) {
            const rows = (await employeeRes.json()) as Array<Record<string, unknown>>;
            if (rows.length > 0) return createApiSuccess(mapEmployee(normalized, rows[0]));
          }
        }
      }
    } catch { /* fallback below */ }
  }

  // Fallback: try app DB (NEW_SUPABASE_URL + NEW_SUPABASE_SERVICE_ROLE_KEY)
  try {
    const appUrl = getAppSupabaseUrl();
    const appKey = getRuntimeEnv().NEW_SUPABASE_SERVICE_ROLE_KEY;
    if (!appKey) {
      const knownName = KNOWN_EMPLOYEE_NAMES[normalized.toLowerCase()];
      return createApiSuccess(knownName ? { username: normalized, name: knownName, nip: null, position: null, unit: null, pangkat: null, status: null, gender: null, education: null } : null);
    }
    const res = await fetch(
      `${appUrl}/rest/v1/mst_pegawai?username=eq.${encodeURIComponent(normalized)}&select=*&limit=1`,
      { headers: serviceHeaders(appKey) }
    );
    if (!res.ok) {
      const knownName = KNOWN_EMPLOYEE_NAMES[normalized.toLowerCase()];
      return createApiSuccess(knownName ? { username: normalized, name: knownName, nip: null, position: null, unit: null, pangkat: null, status: null, gender: null, education: null } : null);
    }
    const rows = (await res.json()) as Array<Record<string, unknown>>;
    const mapped = mapEmployee(normalized, rows[0]);
    const knownName = KNOWN_EMPLOYEE_NAMES[normalized.toLowerCase()];
    return createApiSuccess(mapped ?? (knownName ? { username: normalized, name: knownName, nip: null, position: null, unit: null, pangkat: null, status: null, gender: null, education: null } : null));
  } catch {
    const knownName = KNOWN_EMPLOYEE_NAMES[normalized.toLowerCase()];
    return createApiSuccess(knownName ? { username: normalized, name: knownName, nip: null, position: null, unit: null, pangkat: null, status: null, gender: null, education: null } : null);
  }
}

async function getEmployeesByUsername(usernames: string[]): Promise<Map<string, EmployeeInfo>> {
  const result = new Map<string, EmployeeInfo>();
  await Promise.all(usernames.map(async (username) => {
    const employee = await getEmployeeInfoByUsername(username);
    if (employee.success && employee.data) result.set(username, employee.data);
  }));
  return result;
}

async function requireSuperAdmin(): Promise<ApiResponse<never> | null> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }
  if (user.role !== 'SUPERADMIN') {
    return createApiError(ERROR_CODES.FORBIDDEN, 'Hanya SUPERADMIN yang dapat mengakses');
  }
  return null;
}

export async function getUsers(): Promise<ApiResponse<UserRow[]>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const key = getRuntimeEnv().NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Missing NEW_SUPABASE_SERVICE_ROLE_KEY');
  const appUrl = getAppSupabaseUrl();
  const hdrs = serviceHeaders(key);

  // BATCH QUERY 1: semua UserRoleAccess sekaligus (username + roleId)
  const uraRes = await fetch(
    `${appUrl}/rest/v1/UserRoleAccess?select=username,roleId`,
    { headers: hdrs }
  );
  if (!uraRes.ok) return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal fetch UserRoleAccess');
  const uraRows = (await uraRes.json()) as Array<{ username: string; roleId: string }>;

  const uniqueUsernames = Array.from(new Set(uraRows.map((r) => r.username)));
  if (uniqueUsernames.length === 0) return createApiSuccess([]);

  // BATCH QUERY 2: semua AppRole sekaligus
  const rolesRes = await fetch(
    `${appUrl}/rest/v1/AppRole?select=id,code`,
    { headers: hdrs }
  );
  const allRoles = rolesRes.ok
    ? ((await rolesRes.json()) as Array<{ id: string; code: Role }>)
    : [];
  const roleById = new Map(allRoles.map((r) => [r.id, r.code]));

  // Build roles map per username dari join in-memory
  const rolesByUser = new Map<string, Role[]>();
  for (const row of uraRows) {
    const code = roleById.get(row.roleId);
    if (!code) continue;
    const existing = rolesByUser.get(row.username) ?? [];
    existing.push(code);
    rolesByUser.set(row.username, existing);
  }

  // BATCH QUERY 3-4: employee info dari legacy DB.
  // akun_pengguna hanya menyimpan username -> pegawai_id; detail pegawai ada di mst_pegawai.
  // Tetap batch (bukan per user) agar aman dari limit subrequest Cloudflare Workers.
  const empMap = new Map<string, EmployeeInfo>();
  const authUrl = getAuthSupabaseUrl();
  const authKey = getRuntimeEnv().SUPABASE_SERVICE_ROLE_KEY;
  if (authUrl && authKey) {
    try {
      const usernameFilter = uniqueUsernames
        .map((u) => `username.eq.${encodeURIComponent(u)}`)
        .join(',');
      const accountRes = await fetch(
        `${authUrl}/rest/v1/akun_pengguna?or=(${usernameFilter})&select=username,pegawai_id`,
        { headers: serviceHeaders(authKey) }
      );

      if (accountRes.ok) {
        const accountRows = (await accountRes.json()) as Array<Record<string, unknown>>;
        const usernameByPegawaiId = new Map<string, string>();
        for (const row of accountRows) {
          const username = pickString(row, ['username']);
          const pegawaiId = pickString(row, ['pegawai_id']);
          if (username && pegawaiId) usernameByPegawaiId.set(pegawaiId, username);
        }

        const pegawaiIds = Array.from(usernameByPegawaiId.keys());
        if (pegawaiIds.length > 0) {
              const nipFilter = pegawaiIds
                .flatMap((id) => [`nip_baru.eq.${encodeURIComponent(id)}`, `nip_lama.eq.${encodeURIComponent(id)}`])
                .join(',');
              const pegawaiRes = await fetch(
                `${authUrl}/rest/v1/mst_pegawai?or=(${nipFilter})&select=nip_baru,nip_lama,nama_pegawai,jabatan_id,golongan_id,kode_pendidikan,status,jenis_kelamin`,
                { headers: serviceHeaders(authKey) }
              );

              if (pegawaiRes.ok) {
                const pegawaiRows = (await pegawaiRes.json()) as Array<Record<string, unknown>>;

                // Batch fetch mst_jabatan untuk semua jabatan_id unik
                const jabatanIds = Array.from(new Set(
                  pegawaiRows.map((r) => r.jabatan_id).filter((id): id is number => id != null)
                ));
                const jabatanMap = new Map<number, string>();
                if (jabatanIds.length > 0) {
                  const jabatanFilter = jabatanIds.map((id) => `id.eq.${id}`).join(',');
                  const jabatanRes = await fetch(
                    `${authUrl}/rest/v1/mst_jabatan?or=(${jabatanFilter})&select=id,jabatan,jenis_jabatan`,
                    { headers: serviceHeaders(authKey) }
                  );
                  if (jabatanRes.ok) {
                    const jabatanRows = (await jabatanRes.json()) as Array<{ id: number; jabatan: string; jenis_jabatan: string }>;
                    for (const j of jabatanRows) {
                      const suffix = j.jenis_jabatan ? ` (${j.jenis_jabatan})` : '';
                      jabatanMap.set(j.id, j.jabatan + suffix);
                    }
                  }
                }

                // Batch fetch mst_golongan untuk pangkat
                const golonganIds = Array.from(new Set(
                  pegawaiRows.map((r) => r.golongan_id).filter((id): id is number => id != null)
                ));
                const golonganMap = new Map<number, string>();
                if (golonganIds.length > 0) {
                  const golonganFilter = golonganIds.map((id) => `id.eq.${id}`).join(',');
                  const golonganRes = await fetch(
                    `${authUrl}/rest/v1/mst_golongan?or=(${golonganFilter})&select=id,golongan,pangkat`,
                    { headers: serviceHeaders(authKey) }
                  );
                  if (golonganRes.ok) {
                    const golonganRows = (await golonganRes.json()) as Array<{ id: number; golongan: string; pangkat: string }>;
                    for (const g of golonganRows) golonganMap.set(g.id, `${g.golongan} / ${g.pangkat}`);
                  }
                }

                // Batch fetch mst_pendidikan untuk tingkat pendidikan
                const pendidikanIds = Array.from(new Set(
                  pegawaiRows.map((r) => r.kode_pendidikan).filter((id): id is number => id != null)
                ));
                const pendidikanMap = new Map<number, string>();
                if (pendidikanIds.length > 0) {
                  const pendidikanFilter = pendidikanIds.map((id) => `kode_pendidikan.eq.${id}`).join(',');
                  const pendidikanRes = await fetch(
                    `${authUrl}/rest/v1/mst_pendidikan?or=(${pendidikanFilter})&select=kode_pendidikan,tingkat_pendidikan`,
                    { headers: serviceHeaders(authKey) }
                  );
                  if (pendidikanRes.ok) {
                    const pendidikanRows = (await pendidikanRes.json()) as Array<{ kode_pendidikan: number; tingkat_pendidikan: string }>;
                    for (const p of pendidikanRows) pendidikanMap.set(p.kode_pendidikan, p.tingkat_pendidikan);
                  }
                }

                for (const row of pegawaiRows) {
                  const nipBaru = pickString(row, ['nip_baru']);
                  const nipLama = pickString(row, ['nip_lama']);
                  const username = (nipBaru && usernameByPegawaiId.get(nipBaru)) || (nipLama && usernameByPegawaiId.get(nipLama));
                  if (!username) continue;
                  const jabatanId = typeof row.jabatan_id === 'number' ? row.jabatan_id : null;
                  const jabatanNama = jabatanId ? (jabatanMap.get(jabatanId) ?? null) : null;
                  const golonganId = typeof row.golongan_id === 'number' ? row.golongan_id : null;
                  const pangkatNama = golonganId ? (golonganMap.get(golonganId) ?? null) : null;
                  const pendidikanId = typeof row.kode_pendidikan === 'number' ? row.kode_pendidikan : null;
                  const pendidikanNama = pendidikanId ? (pendidikanMap.get(pendidikanId) ?? null) : null;
                  const enrichedRow: Record<string, unknown> = {
                    ...row,
                    nip: nipBaru ?? nipLama,
                    jabatan: jabatanNama,
                    nama_jabatan: jabatanNama,
                    pangkat: pangkatNama,
                    tingkat_pendidikan: pendidikanNama,
                  };
                  empMap.set(username, mapEmployee(username, enrichedRow)!);
                }
              }
        }
      }
    } catch { /* fallback to KNOWN_EMPLOYEE_NAMES below */ }
  }

  // Compose final rows — zero extra subrequests
  const userRows: UserRow[] = uniqueUsernames.map((username) => {
    let employee = empMap.get(username) ?? null;
    if (!employee) {
      const knownName = KNOWN_EMPLOYEE_NAMES[username.toLowerCase()];
      if (knownName) employee = { username, name: knownName, nip: null, position: null, unit: null, pangkat: null, status: null, gender: null, education: null };
    }
    return { username, roles: rolesByUser.get(username) ?? [], employee };
  });

  return createApiSuccess(userRows);
}

// Map alias for UI backwards compatibility
export const getUserRoles = getUsers;
export const updateRoleAccessProxy = updateRoleAccess;
export const getAvailableRolesProxy = getAvailableRoles;

export async function deleteUserAccess(username: string): Promise<ApiResponse<{ username: string }>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const normalized = username.trim();
  if (!normalized) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Username wajib diisi');
  }

  const key = getRuntimeEnv().NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');

  const res = await fetch(
    `${getAppSupabaseUrl()}/rest/v1/UserRoleAccess?username=eq.${encodeURIComponent(normalized)}`,
    { method: 'DELETE', headers: serviceHeaders(key) }
  );
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal menghapus akses pengguna');
  }

  return createApiSuccess({ username: normalized });
}
