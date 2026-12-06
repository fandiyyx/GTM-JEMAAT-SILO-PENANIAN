import type { Metadata } from 'next'
import { WartaIbadahView } from '@/components/WartaIbadahView'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Warta Jemaat & Jadwal Ibadah - GTM Jemaat Silo Penanian',
  description:
    'Liturgi, pengumuman resmi, jadwal kebaktian minggu pagi, ibadah rumah tangga, dan persekutuan kategorial GTM Jemaat Silo Penanian.',
}

export default function WartaIbadahPage() {
  return <WartaIbadahView />
}
