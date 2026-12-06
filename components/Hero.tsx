"use client"

import Link from 'next/link'
import { Calendar, Heart, BookOpen, ArrowRight } from 'lucide-react'
import { DAILY_DEVOTIONAL } from '@/lib/church-data'
import { usePortal } from '@/components/PortalProvider'

interface HeroProps {
  className?: string
}

export function Hero({ className }: HeroProps = {}) {
  const { openModal } = usePortal()

  return (
    <section id="beranda" className={`pt-6 sm:pt-8 pb-4 ${className ?? ''}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-gtm-purple text-white p-6 sm:p-10 lg:p-11 border border-gtm-purple">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left: Clear Greeting & Main Actions */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-white/90 bg-white/15 px-3.5 py-1.5 rounded-full mb-5">
                <span className="w-2 h-2 rounded-full bg-emerald-300" aria-hidden="true" />
                <span>{DAILY_DEVOTIONAL.liturgySeason}</span>
              </p>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-snug mb-4">
                Menumbuhkan Iman yang Teguh &amp; Melayani dalam Kasih Kristus
              </h1>

              <p className="text-white/90 text-base sm:text-[17px] leading-relaxed max-w-xl mb-7">
                Selamat datang di portal pelayanan resmi{' '}
                <strong className="font-semibold text-white">GTM Jemaat Silo Penanian</strong>.
                Lihat jadwal ibadah mingguan, warta jemaat, renungan harian, serta catatan kas dan
                iuran keluarga dengan mudah.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/warta-ibadah"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gtm-red hover:bg-gtm-red-hover text-white text-sm sm:text-base font-semibold transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Lihat Jadwal &amp; Warta</span>
                </Link>
                <button
                  type="button"
                  onClick={() => openModal('register-service')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gtm-card hover:bg-gtm-surface text-gtm-purple text-sm sm:text-base font-semibold transition-colors"
                >
                  <Heart className="w-4 h-4 text-gtm-green" />
                  <span>Daftar Pelayanan</span>
                </button>
              </div>
            </div>

            {/* Right: High-Contrast Soft-White Devotional Card */}
            <div id="firman-harian" className="lg:col-span-5">
              <div className="rounded-2xl bg-gtm-card text-gtm-charcoal p-6 sm:p-7 border border-gray-300/60">
                <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-gray-200">
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-gtm-purple uppercase">
                    <BookOpen className="w-4 h-4 text-gtm-green" />
                    <span>Firman Hari Ini</span>
                  </div>
                  <span className="text-xs text-gtm-muted tabular-nums">
                    {DAILY_DEVOTIONAL.dateLabel}
                  </span>
                </div>

                <blockquote className="mt-4">
                  <p className="font-serif italic text-lg leading-relaxed text-gtm-charcoal">
                    {DAILY_DEVOTIONAL.verseText}
                  </p>
                  <footer className="mt-2.5 inline-block px-2.5 py-0.5 rounded-md bg-gtm-red text-white text-xs font-bold tracking-wider">
                    {DAILY_DEVOTIONAL.verseRef}
                  </footer>
                </blockquote>

                <p className="mt-4 text-sm text-gtm-charcoal-soft leading-relaxed">
                  {DAILY_DEVOTIONAL.summary}
                </p>

                <div className="mt-5 pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="text-xs text-gtm-muted">
                    Pokok Doa:{' '}
                    <strong className="font-medium text-gtm-charcoal">
                      {DAILY_DEVOTIONAL.prayerTopic}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => openModal('devotional')}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-gtm-purple hover:text-gtm-red transition-colors"
                  >
                    <span>Baca Renungan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
