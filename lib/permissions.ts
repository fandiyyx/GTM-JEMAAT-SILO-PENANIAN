/** Peran & hak akses pengurus. File ini aman dipakai di client maupun server. */
export type Role = 'admin' | 'bendahara' | 'majelis'

export type Permission = 'families:write' | 'dues:write' | 'warta:write' | 'users:manage' | 'cash:write' | 'settings:manage'

export const ROLES: Role[] = ['admin', 'bendahara', 'majelis']

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  bendahara: 'Bendahara',
  majelis: 'Majelis',
}

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: ['families:write', 'dues:write', 'warta:write', 'users:manage', 'cash:write', 'settings:manage'],
  bendahara: ['dues:write', 'cash:write'],
  majelis: ['families:write', 'warta:write'],
}

export function roleCan(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission)
}

export interface SessionUser {
  username: string
  displayName: string
  role: Role
}
