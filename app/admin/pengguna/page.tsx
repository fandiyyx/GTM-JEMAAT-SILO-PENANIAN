import type { Metadata } from 'next'
import { UsersManager } from '@/components/UsersManager'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Kelola Pengurus - GTM Jemaat Silo Penanian',
  robots: { index: false, follow: false },
}

export default async function UsersPage() {
  const user = await requireStaff('/admin/pengguna', 'users:manage')
  return <UsersManager currentUsername={user.username} />
}
