"use client"

import Link from 'next/link'
import { MapPin, Phone, Clock } from 'lucide-react'
import { BrandMark } from '@/components/BrandMark'
import { usePortal } from '@/components/PortalProvider'

interface FooterProps {
  className?: string
}

export function Footer({ className }: FooterProps = {}) {
  const currentYear = new Date().getFullYear()
  const { user, brand } = usePortal()

  return (
    <footer className={`bg-gtm-purple text-white ${className ?? ''}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid md:grid-cols-3 gap-8 pb-8 border-b border-white/15">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <BrandMark brand={brand} className="w-9 h-9" />
              <span className="font-serif text-lg font-bold text-white">{brand.name}</span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed max-w-xs">
              Portal pelayanan {brand.name} untuk informasi ibadah,
              warta jemaat, dan penatalayanan keluarga.
            </p>
          </div>

          {/* Quick Menu */}
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Menu Utama</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Beranda Jemaat
                </Link>
              </li>
              <li>
                <Link href="/warta-ibadah" className="hover:text-white transition-colors">
                  Warta &amp; Jadwal Ibadah
                </Link>
              </li>
              <li>
                {user ? (
                  <Link href="/iuran-wa" className="hover:text-white transition-colors">
                    Iuran Bulanan &amp; Pengingat WA
                  </Link>
                ) : (
                  <Link href="/masuk" className="hover:text-white transition-colors">
                    Masuk Pengurus
                  </Link>
                )}
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Informasi Gereja</h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-200/85 mt-0.5 shrink-0" />
                <span>Gedung Gereja Silo Penanian</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-emerald-200/85 mt-0.5 shrink-0" />
                <span>Ibadah Minggu: Setiap Minggu, 08.30 WITA</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-emerald-200/85 mt-0.5 shrink-0" />
                <span>Sekretariat: +62 812 3456 7890</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs sm:text-sm text-white/75">
          <p>&copy; {currentYear} {brand.name}.</p>
          <p>Melayani Bersama dalam Kasih Kristus</p>
        </div>
      </div>
    </footer>
  )
}
