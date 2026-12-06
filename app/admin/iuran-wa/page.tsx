import type { Metadata } from 'next'
import { IuranWaView } from '@/components/IuranWaView'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Admin Iuran & WA - GTM Jemaat Silo Penanian',
  description: 'Pengelolaan iuran bulanan KK, pengingat WhatsApp, dan rekap kas oleh admin pengelola.',
}

export default async function AdminIuranWaPage() {
  await requireStaff('/admin/iuran-wa')
  return <IuranWaView />
}
