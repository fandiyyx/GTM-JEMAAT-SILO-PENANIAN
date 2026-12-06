import { cookies } from 'next/headers'
import { ROLES, type Role, type SessionUser } from '@/lib/permissions'
import { ApiError } from '@/lib/server/errors'
import { getDb, getSessionSecret } from '@/lib/server/env'
import {
  fromBase64Url,
  hashPassword,
  hmacSha256,
  safeStringEqual,
  sha256Hex,
  toBase64Url,
  verifyPassword,
} from '@/lib/server/crypto'

export const SESSION_COOKIE = 'gtm_session'
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60
const LOCK_WINDOW_MS = 15 * 60 * 1000
const MIN_PASSWORD_LENGTH = 10

interface UserRow {
  username: string
  display_name: string
  role: Role
  password_hash: string
  created_at: string
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

export function normalizeUsername(raw: unknown): string {
  const username = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    throw new ApiError(400, 'Username harus 3–32 karakter: huruf kecil, angka, titik, strip, atau garis bawah.')
  }
  return username
}

export function validatePassword(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length < MIN_PASSWORD_LENGTH || raw.length > 128) {
    throw new ApiError(400, `Kata sandi harus ${MIN_PASSWORD_LENGTH}–128 karakter.`)
  }
  return raw
}

function toSessionUser(u: UserRow): SessionUser {
  return { username: u.username, displayName: u.display_name, role: u.role }
}

async function findUser(username: string): Promise<UserRow | null> {
  return getDb().prepare('SELECT * FROM users WHERE username = ?1').bind(username).first<UserRow>()
}

/* ---------- Token sesi (cookie bertanda tangan HMAC) ---------- */

async function signSession(username: string): Promise<string> {
  const payload = toBase64Url(
    encoder.encode(JSON.stringify({ u: username, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }))
  )
  return `${payload}.${await hmacSha256(getSessionSecret(), payload)}`
}

async function verifySession(token: string): Promise<string | null> {
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = await hmacSha256(getSessionSecret(), payload)
  if (!safeStringEqual(sig, expected)) return null
  try {
    const data = JSON.parse(decoder.decode(fromBase64Url(payload))) as { u?: string; exp?: number }
    if (!data.u || !data.exp || data.exp < Date.now() / 1000) return null
    return data.u
  } catch {
    return null
  }
}

export async function setSessionCookie(username: string, secure: boolean) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, await signSession(username), {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearSessionCookie() {
  const jar = await cookies()
  jar.delete(SESSION_COOKIE)
}

/** Pengguna login saat ini; selalu dicek ulang ke daftar pengguna (akun dihapus = sesi langsung mati). */
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const username = await verifySession(token)
  if (!username) return null
  const user = await findUser(username)
  return user ? toSessionUser(user) : null
}

/* ---------- Pembatasan percobaan login ---------- */

async function lockedMinutes(key: string): Promise<number> {
  const row = await getDb()
    .prepare('SELECT locked_until FROM login_attempts WHERE key = ?1')
    .bind(key)
    .first<{ locked_until: number }>()
  if (row && row.locked_until > Date.now()) return Math.ceil((row.locked_until - Date.now()) / 60000)
  return 0
}

/** Satu pernyataan atomik: tambah hitungan, reset bila jendela habis, kunci bila mencapai batas. */
async function recordFailure(key: string, limit: number) {
  const now = Date.now()
  await getDb()
    .prepare(
      `INSERT INTO login_attempts (key, count, first_at, locked_until) VALUES (?1, 1, ?2, 0)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN ?2 - first_at > ?4 THEN 1 ELSE count + 1 END,
         first_at = CASE WHEN ?2 - first_at > ?4 THEN ?2 ELSE first_at END,
         locked_until = CASE
           WHEN (CASE WHEN ?2 - first_at > ?4 THEN 1 ELSE count + 1 END) >= ?3 THEN ?2 + ?4
           ELSE locked_until END`
    )
    .bind(key, now, limit, LOCK_WINDOW_MS)
    .run()
}

/* ---------- Login ---------- */

let dummyHashPromise: Promise<string> | null = null
function getDummyHash() {
  dummyHashPromise ??= hashPassword('tidak-dipakai-untuk-login')
  return dummyHashPromise
}

export async function login(rawUsername: unknown, rawPassword: unknown, ip: string): Promise<SessionUser> {
  const username =
    typeof rawUsername === 'string' ? rawUsername.trim().toLowerCase() : ''
  const password = typeof rawPassword === 'string' ? rawPassword : ''
  if (!username || !password || username.length > 64 || password.length > 128) {
    throw new ApiError(400, 'Username dan kata sandi wajib diisi.')
  }

  const ipKey = `ip-${await sha256Hex(ip)}`
  const userKey = `u-${await sha256Hex(`${ip}|${username}`)}`
  const wait = Math.max(await lockedMinutes(userKey), await lockedMinutes(ipKey))
  if (wait > 0) {
    throw new ApiError(429, `Terlalu banyak percobaan gagal. Coba lagi sekitar ${wait} menit lagi.`)
  }

  const user = await findUser(username)

  // Selalu hitung hash agar waktu respons tidak membocorkan apakah username ada.
  const valid = await verifyPassword(password, user?.password_hash ?? (await getDummyHash()))
  if (!user || !valid) {
    await recordFailure(userKey, 5)
    await recordFailure(ipKey, 20)
    throw new ApiError(401, 'Username atau kata sandi salah.')
  }

  await getDb().prepare('DELETE FROM login_attempts WHERE key = ?1').bind(userKey).run()
  return toSessionUser(user)
}

/* ---------- Manajemen pengguna (khusus admin) ---------- */

export async function listUsers(): Promise<(SessionUser & { createdAt: string })[]> {
  const { results } = await getDb()
    .prepare('SELECT * FROM users ORDER BY created_at, username')
    .all<UserRow>()
  return results.map((u) => ({ ...toSessionUser(u), createdAt: u.created_at }))
}

export async function createUser(input: Record<string, unknown>) {
  const username = normalizeUsername(input.username)
  const password = validatePassword(input.password)
  const role = ROLES.find((r) => r === input.role)
  if (!role) throw new ApiError(400, 'Peran tidak valid.')
  const displayName =
    typeof input.displayName === 'string' && input.displayName.trim()
      ? input.displayName.trim().slice(0, 60)
      : username
  const passwordHash = await hashPassword(password)

  const res = await getDb()
    .prepare(
      `INSERT OR IGNORE INTO users (username, display_name, role, password_hash, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    )
    .bind(username, displayName, role, passwordHash, new Date().toISOString())
    .run()
  if (res.meta.changes === 0) throw new ApiError(409, `Username "${username}" sudah dipakai.`)
}

export async function deleteUser(rawUsername: unknown, actingUsername: string) {
  const username = normalizeUsername(rawUsername)
  if (username === actingUsername) throw new ApiError(400, 'Anda tidak dapat menghapus akun sendiri.')
  // Atomik: admin terakhir tidak akan terhapus walau dua permintaan bersamaan.
  const res = await getDb()
    .prepare(
      `DELETE FROM users WHERE username = ?1
       AND NOT (role = 'admin' AND (SELECT COUNT(*) FROM users WHERE role = 'admin') <= 1)`
    )
    .bind(username)
    .run()
  if (res.meta.changes === 0) {
    if (!(await findUser(username))) throw new ApiError(404, 'Pengguna tidak ditemukan.')
    throw new ApiError(400, 'Tidak dapat menghapus admin terakhir.')
  }
}

export async function resetPassword(rawUsername: unknown, rawPassword: unknown) {
  const username = normalizeUsername(rawUsername)
  const passwordHash = await hashPassword(validatePassword(rawPassword))
  const res = await getDb()
    .prepare('UPDATE users SET password_hash = ?2 WHERE username = ?1')
    .bind(username, passwordHash)
    .run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Pengguna tidak ditemukan.')
}
