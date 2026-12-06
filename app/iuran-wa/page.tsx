import type { Metadata } from 'next'
import { IuranWaView } from '@/components/IuranWaView'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Iuran Bulanan KK & Pengingat WA - GTM Jemaat Silo Penanian',
  description:
    'Penatalayanan kas bulanan jemaat, status pembayaran iuran kepala keluarga, pengingat WhatsApp, dan salin rekap periode.',
}

export default async function IuranWaPage() {
  await requireStaff('/iuran-wa')
  return <IuranWaView />
}
