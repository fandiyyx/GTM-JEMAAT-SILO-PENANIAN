import type { Metadata } from 'next'
import { CashBookView } from '@/components/CashBookView'
import { requireStaff } from '@/lib/server/guard'

export const runtime = 'edge'

export const metadata: Metadata = {
  title: 'Buku Kas',
  robots: { index: false, follow: false },
}

export default async function CashBookPage() {
  await requireStaff('/admin/buku-kas')
  return <CashBookView />
}
