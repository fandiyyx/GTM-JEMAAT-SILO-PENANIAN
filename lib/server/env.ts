import { getRequestContext } from '@cloudflare/next-on-pages'
import { ApiError } from '@/lib/server/errors'

/** Subset API D1 yang dipakai aplikasi. */
export interface D1PreparedLike {
  bind(...values: unknown[]): D1PreparedLike
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  run(): Promise<{ meta: { changes: number } }>
}

export interface D1Like {
  prepare(sql: string): D1PreparedLike
  batch<T = unknown>(statements: D1PreparedLike[]): Promise<{ results: T[]; meta: { changes: number } }[]>
}

export interface AppEnv {
  DB: D1Like
  SESSION_SECRET?: string
}

export function getEnv(): AppEnv {
  const env = getRequestContext().env as unknown as Partial<AppEnv>
  if (!env.DB) {
    throw new ApiError(500, 'Binding D1 "DB" belum dikonfigurasi di Cloudflare Pages.')
  }
  return env as AppEnv
}

export function getDb(): D1Like {
  return getEnv().DB
}

export function getSessionSecret(): string {
  const secret = getEnv().SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new ApiError(500, 'Secret "SESSION_SECRET" belum diatur (minimal 32 karakter).')
  }
  return secret
}
