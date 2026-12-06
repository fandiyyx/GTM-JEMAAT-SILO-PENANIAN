import { addWarta, deleteWarta, snapshot, updateWarta } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

const opts = { permission: 'warta:write' } as const

export const POST = route(opts, async ({ req }) => snapshot(await addWarta(await readBody(req))))
export const PATCH = route(opts, async ({ req }) => snapshot(await updateWarta(await readBody(req))))
export const DELETE = route(opts, async ({ req }) => snapshot(await deleteWarta(await readBody(req))))
