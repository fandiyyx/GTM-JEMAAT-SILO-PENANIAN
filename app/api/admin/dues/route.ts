import { snapshot, toggleDues } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

export const POST = route({ permission: 'dues:write' }, async ({ req }) =>
  snapshot(await toggleDues(await readBody(req)))
)
