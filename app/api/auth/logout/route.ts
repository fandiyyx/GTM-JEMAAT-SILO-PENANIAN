import { clearSessionCookie } from '@/lib/server/auth'
import { route } from '@/lib/server/http'

export const runtime = 'edge'

export const POST = route({}, async () => {
  await clearSessionCookie()
  return { ok: true }
})
