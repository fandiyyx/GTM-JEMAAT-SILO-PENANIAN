import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Lora } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { PortalProvider } from '@/components/PortalProvider'
import { PortalModals } from '@/components/PortalModals'
import { EditModals } from '@/components/EditModals'
import { getSessionUser } from '@/lib/server/auth'
import { buildAdminData, buildPublicData, getState } from '@/lib/server/db'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const lora = Lora({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'GTM Jemaat Silo Penanian - Gereja Toraja Mamasa',
  description:
    'Portal pelayanan resmi GTM Jemaat Silo Penanian. Jadwal ibadah mingguan, warta jemaat, agenda persekutuan, dan transparansi persembahan.',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()
  const state = await getState()
  // Data keluarga, nomor WA, dan saldo kas hanya dikirim ke browser bila sudah login.
  const initial = {
    user,
    publicData: buildPublicData(state),
    adminData: user ? buildAdminData(state) : null,
  }

  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${lora.variable}`}>
      <body className="font-sans antialiased">
        <PortalProvider initial={initial}>
          <Header />
          <main>{children}</main>
          <Footer />
          <PortalModals />
          <EditModals />
        </PortalProvider>
      </body>
    </html>
  )
}
