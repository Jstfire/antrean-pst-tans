import * as v from 'valibot';

// Auth schemas
export const LoginSchema = v.object({
  username: v.pipe(v.string(), v.minLength(3, 'Username minimal 3 karakter')),
  password: v.pipe(v.string(), v.minLength(6, 'Password minimal 6 karakter')),
});

export type LoginInput = v.InferOutput<typeof LoginSchema>;

export const CreateUserSchema = v.object({
  username: v.pipe(v.string(), v.minLength(3, 'Username minimal 3 karakter')),
  password: v.pipe(v.string(), v.minLength(6, 'Password minimal 6 karakter')),
  name: v.pipe(v.string(), v.minLength(1, 'Nama wajib diisi')),
  role: v.picklist(['SUPERADMIN', 'ADMIN', 'VIEWER'], 'Role tidak valid'),
});

export type CreateUserInput = v.InferOutput<typeof CreateUserSchema>;

export const UpdateUserSchema = v.object({
  name: v.optional(v.pipe(v.string(), v.minLength(1, 'Nama wajib diisi'))),
  username: v.optional(v.pipe(v.string(), v.minLength(3, 'Username minimal 3 karakter'))),
  password: v.optional(v.pipe(v.string(), v.minLength(6, 'Password minimal 6 karakter'))),
  role: v.optional(v.picklist(['SUPERADMIN', 'ADMIN', 'VIEWER'], 'Role tidak valid')),
});

export type UpdateUserInput = v.InferOutput<typeof UpdateUserSchema>;

// Service schemas
export const CreateServiceSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, 'Nama layanan wajib diisi')),
});

export type CreateServiceInput = v.InferOutput<typeof CreateServiceSchema>;

export const UpdateServiceSchema = v.object({
  name: v.optional(v.pipe(v.string(), v.minLength(1, 'Nama layanan wajib diisi'))),
  status: v.optional(v.picklist(['ACTIVE', 'INACTIVE'], 'Status tidak valid')),
});

export type UpdateServiceInput = v.InferOutput<typeof UpdateServiceSchema>;

// Visitor form schema
export const SubmitVisitorFormSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, 'Nama wajib diisi')),
  phone: v.pipe(v.string(), v.minLength(1, 'Nomor telepon wajib diisi')),
  institution: v.optional(v.string()),
  email: v.optional(v.pipe(v.string(), v.email('Format email tidak valid'))),
  serviceId: v.pipe(v.string(), v.uuid('Service ID tidak valid')),
  queueType: v.picklist(['ONLINE', 'OFFLINE'], 'Tipe antrean tidak valid'),
  tempUuid: v.pipe(v.string(), v.minLength(1, 'Temp UUID wajib diisi')),
});

export type SubmitVisitorFormInput = v.InferOutput<typeof SubmitVisitorFormSchema>;

/**
 * Validate input against a schema and return formatted errors
 */
export function validateInput<T>(
  schema: v.GenericSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string[]> } {
  const result = v.safeParse(schema, data);
  if (result.success) {
    return { success: true, data: result.output };
  }

  const errors: Record<string, string[]> = {};
  for (const issue of result.issues) {
    const path = issue.path?.map((p) => ('key' in p ? String(p.key) : '')).join('.') || '_root';
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(issue.message);
  }

  return { success: false, errors };
}
