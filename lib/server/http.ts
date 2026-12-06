import { NextResponse } from 'next/server'
import { roleCan, type Permission, type SessionUser } from '@/lib/permissions'
import { ApiError } from '@/lib/server/errors'
import { getSessionUser } from '@/lib/server/auth'

interface Ctx {
  req: Request
  user: SessionUser | null
}

interface Options {
  /** Hak akses yang dibutuhkan. Tanpa opsi ini endpoint bersifat publik (mis. login). */
  permission?: Permission
  /** Wajib login (peran apa pun). Otomatis true bila permission diisi. */
  auth?: boolean
}

export function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

function assertSameOrigin(req: Request) {
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== req.headers.get('host')) {
    throw new ApiError(403, 'Permintaan lintas situs ditolak.')
  }
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    throw new ApiError(415, 'Content-Type harus application/json.')
  }
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json()
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>
  } catch {
    /* jatuh ke error di bawah */
  }
  throw new ApiError(400, 'Isi permintaan tidak valid.')
}

/** Pembungkus route handler: cek origin, autentikasi, hak akses, dan format error seragam. */
export function route(options: Options, handler: (ctx: Ctx) => Promise<unknown>) {
  return async (req: Request) => {
    try {
      if (req.method !== 'GET') assertSameOrigin(req)
      let user: SessionUser | null = null
      if (options.permission || options.auth) {
        user = await getSessionUser()
        if (!user) throw new ApiError(401, 'Silakan masuk terlebih dahulu.')
        if (options.permission && !roleCan(user.role, options.permission)) {
          throw new ApiError(403, 'Peran Anda tidak memiliki izin untuk tindakan ini.')
        }
      }
      return jsonResponse(await handler({ req, user }))
    } catch (err) {
      if (err instanceof ApiError) return jsonResponse({ error: err.message }, err.status)
      console.error(err)
      return jsonResponse({ error: 'Terjadi kesalahan pada server.' }, 500)
    }
  }
}
