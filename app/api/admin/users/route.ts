import { createUser, deleteUser, listUsers, resetPassword } from '@/lib/server/auth'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

const opts = { permission: 'users:manage' } as const

export const GET = route(opts, async () => ({ users: await listUsers() }))

export const POST = route(opts, async ({ req }) => {
  await createUser(await readBody(req))
  return { users: await listUsers() }
})

export const PATCH = route(opts, async ({ req }) => {
  const body = await readBody(req)
  await resetPassword(body.username, body.password)
  return { users: await listUsers() }
})

export const DELETE = route(opts, async ({ req, user }) => {
  const body = await readBody(req)
  await deleteUser(body.username, user!.username)
  return { users: await listUsers() }
})
