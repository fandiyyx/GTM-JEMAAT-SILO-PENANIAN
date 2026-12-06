import { addFamily, snapshot } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

export const POST = route({ permission: 'families:write' }, async ({ req }) =>
  snapshot(await addFamily(await readBody(req)))
)
