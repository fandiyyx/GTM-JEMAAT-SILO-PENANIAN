"use client"

import Link from 'next/link'
import { useState } from 'react'
import {
  Users,
  Clock,
  Award,
  Heart,
  ChevronDown,
  ChevronUp,
  Bell,
  BellRing,
  MapPin,
  UserCheck,
  ArrowRight,
} from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import type { WartaCategory } from '@/lib/church-data'

function formatRupiah(amount: number) {
  return `Rp ${amount.toLocaleString('id-ID')}`
}

const categoryBadgeStyles: Record<WartaCategory, string> = {
  Liturgi: 'bg-gtm-purple text-white',
  Diakonia: 'bg-gtm-green/10 text-gtm-green border border-gtm-green/25',
  Pembangunan: 'bg-gtm-red/10 text-gtm-red border border-gtm-red/25',
  Kategorial: 'bg-gtm-green/10 text-gtm-green border border-gtm-green/25',
}

export function HomeDashboard() {
  const { adminStats: stats, wartaList, agendaList, showToast } = usePortal()

  const [expandedWartaId, setExpandedWartaId] = useState<string | null>(null)
  const [selectedAgendaId, setSelectedAgendaId] = useState<string | null>(null)
  const [remindedAgendaIds, setRemindedAgendaIds] = useState<Record<string, boolean>>({})

  if (!stats) return null // halaman ini hanya dirender untuk pengurus yang sudah login

  const latestWarta = wartaList.slice(0, 2)

  const statCards = [
    {
      label: 'Kepala Keluarga',
      value: `${stats.kkCount} KK`,
      subtitle: `${stats.memberCount} Jiwa Terdaftar`,
      subtitleTone: 'text-gtm-muted',
      icon: Users,
      iconStyle: 'bg-gtm-purple/10 text-gtm-purple',
    },
    {
      label: 'Ibadah Minggu',
      value: stats.sundayTime,
      subtitle: stats.churchLocation,
      subtitleTone: 'text-gtm-muted',
      icon: Clock,
      iconStyle: 'bg-gtm-purple/10 text-gtm-purple',
    },
    {
      label: 'Kas & Persembahan',
      value: formatRupiah(stats.cashBalance),
      subtitle: `Iuran Des lunas: ${formatRupiah(stats.paidDues)}`,
      subtitleTone: 'text-gtm-green font-semibold',
      icon: Award,
      iconStyle: 'bg-gtm-green/10 text-gtm-green',
    },
    {
      label: 'Komisi Pelayanan',
      value: `${stats.commissionCount} Komisi`,
      subtitle: 'SMGT, PPGT, PWGT & PKBGT',
      subtitleTone: 'text-gtm-muted',
      icon: Heart,
      iconStyle: 'bg-gtm-green/10 text-gtm-green',
    },
  ]

  const toggleReminder = (id: string, title: string) => {
    const nextState = !remindedAgendaIds[id]
    setRemindedAgendaIds((prev) => ({ ...prev, [id]: nextState }))
    showToast(
      nextState
        ? `Pengingat diaktifkan untuk "${title}".`
        : `Pengingat untuk "${title}" dinonaktifkan.`
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-14 space-y-8">
      {/* 4 Summary Cards */}
      <section id="statistik-jemaat" aria-label="Ringkasan Data Jemaat">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="card-surface p-5 sm:p-6 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-gtm-muted uppercase tracking-wide">
                  {card.label}
                </span>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${card.iconStyle}`}
                >
                  <card.icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gtm-purple tabular-nums">
                  {card.value}
                </div>
                <p className={`text-sm mt-1 ${card.subtitleTone}`}>{card.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main 2-Column Content: Warta Terbaru & Agenda Pekan Ini */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Warta Terbaru */}
        <div id="warta-terbaru" className="lg:col-span-7 card-surface p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200">
            <div>
              <h2 className="font-serif text-2xl font-bold text-gtm-purple">Warta Terbaru</h2>
              <p className="text-sm text-gtm-muted mt-0.5">
                Pengumuman dan jadwal kegiatan jemaat terkini
              </p>
            </div>

            <Link
              href="/warta-ibadah"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gtm-purple hover:text-gtm-red transition-colors"
            >
              <span>Lihat Semua ({wartaList.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {latestWarta.map((item) => {
              const isExpanded = expandedWartaId === item.id
              return (
                <article
                  key={item.id}
                  className="rounded-xl bg-gtm-surface border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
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

                  <p className="mt-2 text-sm sm:text-[15px] text-gtm-charcoal-soft leading-relaxed">
                    {item.summary}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-gray-200 space-y-2 text-sm text-gtm-charcoal-soft leading-relaxed">
                      <p>{item.detail}</p>
                      <p className="inline-flex items-center gap-1.5 text-sm font-medium text-gtm-green">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span>{item.location}</span>
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedWartaId(isExpanded ? null : item.id)}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gtm-purple hover:text-gtm-red transition-colors"
                  >
                    <span>{isExpanded ? 'Tutup detail' : 'Baca selengkapnya'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </article>
              )
            })}
          </div>
        </div>

        {/* Right: Agenda Pekan Ini */}
        <div id="agenda-pekan" className="lg:col-span-5 card-surface p-6 sm:p-7">
          <div className="pb-4 border-b border-gray-200">
            <h2 className="font-serif text-2xl font-bold text-gtm-purple">Agenda Pekan Ini</h2>
            <p className="text-sm text-gtm-muted mt-0.5">
              Klik salah satu jadwal untuk melihat detail pelayan
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {agendaList.map((agenda) => {
              const isSelected = selectedAgendaId === agenda.id
              const isReminded = Boolean(remindedAgendaIds[agenda.id])

              return (
                <div
                  key={agenda.id}
                  className={`rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-white border-gtm-purple/40'
                      : 'bg-gtm-surface border-gray-200 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedAgendaId(isSelected ? null : agenda.id)}
                    className="w-full text-left p-4 flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gtm-purple text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-[11px] font-bold text-white/80 uppercase leading-none">
                        {agenda.dayShort}
                      </span>
                      <span className="text-base font-bold tabular-nums leading-tight mt-0.5">
                        {agenda.dateNum}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-gtm-charcoal leading-snug">
                        {agenda.title}
                      </h3>
                      <p className="text-sm text-gtm-muted mt-0.5">
                        <span className="tabular-nums font-medium text-gtm-charcoal-soft">
                          {agenda.time}
                        </span>{' '}
                        • {agenda.location}
                      </p>
                    </div>
                  </button>

                  {isSelected && (
                    <div className="px-4 pb-4 pt-3 border-t border-gray-200 space-y-2.5 text-sm text-gtm-charcoal-soft">
                      <div className="flex items-center gap-2 font-medium text-gtm-purple">
                        <UserCheck className="w-4 h-4 text-gtm-green shrink-0" />
                        <span>{agenda.leader}</span>
                      </div>
                      <p className="leading-relaxed">{agenda.notes}</p>
                      <button
                        type="button"
                        onClick={() => toggleReminder(agenda.id, agenda.title)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          isReminded
                            ? 'bg-gtm-green text-white'
                            : 'bg-gtm-purple/10 hover:bg-gtm-purple/15 text-gtm-purple'
                        }`}
                      >
                        {isReminded ? (
                          <>
                            <BellRing className="w-4 h-4" />
                            <span>Pengingat Aktif</span>
                          </>
                        ) : (
                          <>
                            <Bell className="w-4 h-4" />
                            <span>Ingatkan Saya</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
