import { login, setSessionCookie } from '@/lib/server/auth'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

export const POST = route({}, async ({ req }) => {
  const body = await readBody(req)
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  const user = await login(body.username, body.password, ip)
  await setSessionCookie(user.username, new URL(req.url).protocol === 'https:')
  return { user }
})
