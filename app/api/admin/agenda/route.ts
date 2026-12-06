import { addAgenda, deleteAgenda, snapshot, updateAgenda } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

const opts = { permission: 'warta:write' } as const

export const POST = route(opts, async ({ req }) => snapshot(await addAgenda(await readBody(req))))
export const PATCH = route(opts, async ({ req }) => snapshot(await updateAgenda(await readBody(req))))
export const DELETE = route(opts, async ({ req }) => snapshot(await deleteAgenda(await readBody(req))))
