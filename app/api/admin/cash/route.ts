import { addCash, deleteCash, setOpeningBalance, snapshot } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

const opts = { permission: 'cash:write' } as const

export const POST = route(opts, async ({ req, user }) =>
  snapshot(await addCash(await readBody(req), user!.username))
)
export const PATCH = route(opts, async ({ req }) => snapshot(await setOpeningBalance(await readBody(req))))
export const DELETE = route(opts, async ({ req }) => snapshot(await deleteCash(await readBody(req))))
