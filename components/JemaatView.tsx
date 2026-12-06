"use client"

import { useState } from 'react'
import {
  Calendar,
  MapPin,
  ChevronDown,
  ChevronUp,
  Clock,
} from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import {
  DUES_PERIODS,
  WORSHIP_SCHEDULES,
  type DuesPeriodKey,
  type WartaCategory,
} from '@/lib/church-data'

const categoryBadgeStyles: Record<WartaCategory, string> = {
  Liturgi: 'bg-gtm-purple text-white',
  Diakonia: 'bg-gtm-green/10 text-gtm-green border border-gtm-green/25',
  Pembangunan: 'bg-gtm-red/10 text-gtm-red border border-gtm-red/25',
  Kategorial: 'bg-gtm-green/10 text-gtm-green border border-gtm-green/25',
}

export function JemaatView() {
  const { wartaList, agendaList, duesSummary } = usePortal()

  const [period, setPeriod] = useState<DuesPeriodKey>('Desember 2026')
  const [expandedWartaId, setExpandedWartaId] = useState<string | null>(null)

  const summary = duesSummary[period] ?? { paidCount: 0, totalCount: 0 }
  const unpaidCount = summary.totalCount - summary.paidCount
  const progressPercent =
    summary.totalCount > 0 ? Math.round((summary.paidCount / summary.totalCount) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Simple Greeting Banner */}
        <section className="rounded-3xl bg-gtm-purple text-white p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-2">
            Informasi Khusus Jemaat
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
            Selamat Datang, Keluarga Besar GTM Jemaat Silo Penanian
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
            Halaman ini memuat informasi ringkas untuk jemaat: jadwal kumpulan ibadah, status
            pembayaran iuran bulanan, dan pengumuman resmi gereja.
          </p>
        </section>

        {/* 1. JADWAL KUMPULAN */}
        <section id="jadwal-kumpulan" className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-bold text-gtm-purple">1. Jadwal Kumpulan</h2>
            <p className="text-sm text-gtm-muted mt-0.5">
              Jadwal ibadah rutin dan persekutuan keluarga pekan ini
            </p>
          </div>

          {/* 3 Routine Worship Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {WORSHIP_SCHEDULES.map((item) => {
              const isFeatured = Boolean(item.featured)
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-5 sm:p-6 ${
                    isFeatured ? 'bg-gtm-purple text-white' : 'card-surface'
                  }`}
                >
                  <span
                    className={`inline-block text-xs font-bold uppercase tracking-wide mb-2 ${
                      isFeatured
                        ? 'px-2.5 py-0.5 rounded-full bg-gtm-red text-white'
                        : 'text-gtm-purple'
                    }`}
                  >
                    {item.eyebrow}
                  </span>
                  <h3
                    className={`font-serif text-lg font-bold ${
                      isFeatured ? 'text-white' : 'text-gtm-charcoal'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`mt-1 text-sm font-semibold tabular-nums flex items-center gap-1.5 ${
                      isFeatured ? 'text-white/90' : 'text-gtm-purple'
                    }`}
                  >
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{item.schedule}</span>
                  </p>
                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      isFeatured ? 'text-white/85' : 'text-gtm-charcoal-soft'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Weekly Kumpulan Agenda */}
          <div className="card-surface p-5 sm:p-6">
            <h3 className="font-serif text-lg font-bold text-gtm-purple mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gtm-green" />
              <span>Jadwal Kumpulan Pekan Ini</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {agendaList.map((agenda) => (
                <div
                  key={agenda.id}
                  className="rounded-xl bg-gtm-surface border border-gray-300/60 p-4 flex items-start gap-3.5"
                >
                  <div className="w-12 h-12 rounded-xl bg-gtm-purple text-white flex flex-col items-center justify-center shrink-0">
                    <span className="text-[11px] font-bold text-white/80 uppercase leading-none">
                      {agenda.dayShort}
                    </span>
                    <span className="text-base font-bold tabular-nums leading-tight mt-0.5">
                      {agenda.dateNum}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-bold text-gtm-charcoal leading-snug">
                      {agenda.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-gtm-charcoal-soft mt-1 tabular-nums">
                      {agenda.time}
                    </p>
                    <p className="text-xs text-gtm-muted mt-0.5">{agenda.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. RINGKASAN IURAN (tanpa nama keluarga) */}
        <section id="status-bayar" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-gtm-purple">
                2. Ringkasan Iuran Bulanan
              </h2>
              <p className="text-sm text-gtm-muted mt-0.5">
                Capaian iuran keluarga periode {period}
              </p>
            </div>

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as DuesPeriodKey)}
              aria-label="Pilih periode iuran"
              className="px-3.5 py-2.5 rounded-xl bg-gtm-card border border-gray-300/70 text-sm font-semibold text-gtm-charcoal focus:outline-none focus:border-gtm-purple"
            >
              {DUES_PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm sm:text-base text-gtm-charcoal-soft">
                <strong className="text-gtm-green tabular-nums">{summary.paidCount} KK</strong> sudah
                membayar, <strong className="text-gtm-red tabular-nums">{unpaidCount} KK</strong>{' '}
                belum, dari {summary.totalCount} KK terdaftar.
              </p>
              <span className="font-bold text-gtm-green tabular-nums">{progressPercent}%</span>
            </div>
            <div
              className="mt-3 h-2.5 rounded-full bg-gray-200 overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gtm-green transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-gtm-muted">
              Rincian per keluarga hanya dapat dilihat oleh pengurus. Untuk memastikan status iuran
              Anda, hubungi bendahara jemaat.
            </p>
          </div>
        </section>

        {/* 3. PENGUMUMAN */}
        <section id="pengumuman" className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-bold text-gtm-purple">3. Pengumuman Jemaat</h2>
            <p className="text-sm text-gtm-muted mt-0.5">
              Warta dan pemberitahuan resmi untuk seluruh keluarga jemaat
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {wartaList.map((item) => {
              const isExpanded = expandedWartaId === item.id
              return (
                <article
                  key={item.id}
                  className="card-surface p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold ${categoryBadgeStyles[item.category]}`}
                      >
                        {item.category}
                      </span>
                      <span className="text-xs sm:text-sm text-gtm-muted tabular-nums">
                        {item.dateLabel}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl font-bold text-gtm-charcoal leading-snug">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 text-sm sm:text-[15px] text-gtm-charcoal-soft leading-relaxed">
                      {item.summary}
                    </p>

                    {isExpanded && (
                      <p className="mt-3 pt-3 border-t border-gray-200 text-sm text-gtm-charcoal-soft leading-relaxed">
                        {item.detail}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-gtm-green font-medium">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>{item.location}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setExpandedWartaId(isExpanded ? null : item.id)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-gtm-purple hover:text-gtm-red transition-colors"
                    >
                      <span>{isExpanded ? 'Tutup' : 'Baca detail'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
