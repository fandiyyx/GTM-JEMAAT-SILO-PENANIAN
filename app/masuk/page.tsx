import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/LoginForm'
import { getSessionUser } from '@/lib/server/auth'
import { safeNext } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Masuk Pengurus - GTM Jemaat Silo Penanian',
  robots: { index: false, follow: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const next = safeNext((await searchParams).next)
  if (await getSessionUser()) redirect(next)
  return <LoginForm next={next} />
}
