import type { Metadata } from 'next'
import { Hero } from '@/components/Hero'
import { HomeDashboard } from '@/components/HomeDashboard'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Admin Pengelola - GTM Jemaat Silo Penanian',
  description:
    'Dashboard lengkap untuk admin pengelola GTM Jemaat Silo Penanian: pengelolaan KK, warta, kas & persembahan, serta agenda pelayanan.',
}

export default async function AdminHomePage() {
  await requireStaff('/admin')
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <HomeDashboard />
    </div>
  )
}
