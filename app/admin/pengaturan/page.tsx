import type { Metadata } from 'next'
import { BrandSettings } from '@/components/BrandSettings'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Pengaturan Gereja',
  robots: { index: false, follow: false },
}

export default async function SettingsPage() {
  await requireStaff('/admin/pengaturan', 'settings:manage')
  return <BrandSettings />
}
