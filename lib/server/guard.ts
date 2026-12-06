import { redirect } from 'next/navigation'
import { roleCan, type Permission, type SessionUser } from '@/lib/permissions'
import { getSessionUser } from '@/lib/server/auth'

/** Dipakai di halaman terlindungi: tanpa login → /masuk; tanpa izin → /admin. */
export async function requireStaff(
  currentPath: string,
  permission?: Permission
): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect(`/masuk?next=${encodeURIComponent(currentPath)}`)
  if (permission && !roleCan(user.role, permission)) redirect('/admin')
  return user
}

/** Hanya izinkan tujuan redirect ke halaman pengurus. */
export function safeNext(raw: unknown): string {
  if (typeof raw === 'string' && /^\/(admin|iuran-wa)(\/[A-Za-z0-9_\-/]*)?$/.test(raw)) return raw
  return '/admin'
}
