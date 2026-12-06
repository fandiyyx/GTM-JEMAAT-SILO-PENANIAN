import type { Metadata } from 'next'
import { WartaIbadahView } from '@/components/WartaIbadahView'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Admin Warta & Ibadah - GTM Jemaat Silo Penanian',
  description: 'Pengelolaan warta jemaat dan jadwal ibadah oleh admin pengelola.',
}

export default async function AdminWartaIbadahPage() {
  await requireStaff('/admin/warta-ibadah')
  return <WartaIbadahView />
}
