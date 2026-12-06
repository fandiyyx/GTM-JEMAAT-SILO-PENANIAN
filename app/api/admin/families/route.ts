import { addFamily, deleteFamily, snapshot, updateFamily } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

const opts = { permission: 'families:write' } as const

export const POST = route(opts, async ({ req }) => snapshot(await addFamily(await readBody(req))))
export const PATCH = route(opts, async ({ req }) => snapshot(await updateFamily(await readBody(req))))
export const DELETE = route(opts, async ({ req }) => snapshot(await deleteFamily(await readBody(req))))
