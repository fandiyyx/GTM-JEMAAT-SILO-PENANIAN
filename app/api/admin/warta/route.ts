import { addWarta, snapshot } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

export const POST = route({ permission: 'warta:write' }, async ({ req }) =>
  snapshot(await addWarta(await readBody(req)))
)
