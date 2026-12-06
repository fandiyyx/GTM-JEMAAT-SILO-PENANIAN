"use client"

import { useState } from 'react'
import { Plus, Users, Music, Search, MapPin, ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { WORSHIP_SCHEDULES, type WartaCategory, type WorshipSchedule } from '@/lib/church-data'

const FILTER_TABS: Array<'Semua' | WartaCategory> = [
  'Semua',
  'Liturgi',
  'Diakonia',
  'Pembangunan',
  'Kategorial',
]

const badgeStyles: Record<WartaCategory, string> = {
  Liturgi: 'bg-gtm-purple text-white',
  Diakonia: 'bg-gtm-green/10 text-gtm-green border border-gtm-green/25',
  Pembangunan: 'bg-gtm-red/10 text-gtm-red border border-gtm-red/25',
  Kategorial: 'bg-gtm-green/10 text-gtm-green border border-gtm-green/25',
}

function ScheduleIcon({ type }: { type: WorshipSchedule['iconType'] }) {
  if (type === 'cross') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="w-5 h-5"
        aria-hidden="true"
      >
        <path d="M12 3v18M7 9h10" />
      </svg>
    )
  }
  if (type === 'users') {
    return <Users className="w-5 h-5" />
  }
  return <Music className="w-5 h-5" />
}

export function WartaIbadahView() {
  const { wartaList, agendaList, openModal, can, startEdit, askDelete } = usePortal()
  const [activeTab, setActiveTab] = useState<'Semua' | WartaCategory>('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredWarta = wartaList.filter((item) => {
    const matchesCategory = activeTab === 'Semua' || item.category === activeTab
    const q = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gtm-purple">
              Warta Jemaat &amp; Jadwal Ibadah
            </h1>
            <p className="text-sm sm:text-base text-gtm-muted mt-1">
              Informasi jadwal kebaktian rutin dan pengumuman resmi jemaat
            </p>
          </div>

          {can('warta:write') && (
            <button
              type="button"
              onClick={() => openModal('add-warta')}
              className="btn-primary inline-flex items-center justify-center gap-2 text-sm sm:text-base self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Warta</span>
            </button>
          )}
        </div>

        {/* 3 Routine Worship Schedule Cards */}
        <section aria-label="Jadwal Ibadah Rutin">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WORSHIP_SCHEDULES.map((item) => {
              const isFeatured = Boolean(item.featured)
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between gap-3 ${
                    isFeatured
                      ? 'bg-gtm-purple text-white border border-gtm-purple'
                      : 'card-surface'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span
                        className={`text-xs font-bold uppercase tracking-wide ${
                          isFeatured
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full bg-gtm-red text-white'
                            : item.iconType === 'music'
                              ? 'text-gtm-green'
                              : 'text-gtm-purple'
                        }`}
                      >
                        {item.eyebrow}
                      </span>
                      <span
                        className={
                          isFeatured
                            ? 'text-white/90'
                            : item.iconType === 'music'
                              ? 'text-gtm-green'
                              : 'text-gtm-purple'
                        }
                      >
                        <ScheduleIcon type={item.iconType} />
                      </span>
                    </div>

                    <h2
                      className={`font-serif text-xl font-bold leading-snug ${
                        isFeatured ? 'text-white' : 'text-gtm-purple'
                      }`}
                    >
                      {item.title}
                    </h2>

                    <p
                      className={`text-sm sm:text-base font-semibold mt-1 tabular-nums ${
                        isFeatured ? 'text-white/95' : 'text-gtm-charcoal'
                      }`}
                    >
                      {item.schedule}
                    </p>
                  </div>

                  <p
                    className={`text-sm leading-relaxed ${
                      isFeatured ? 'text-white/85' : 'text-gtm-charcoal-soft'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Filter Tabs & Search */}
        <section aria-label="Daftar Warta Jemaat" className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {FILTER_TABS.map((tab) => {
                const active = activeTab === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-gtm-purple text-white'
                        : 'bg-white hover:bg-gray-100 text-gtm-charcoal-soft border border-gray-200'
                    }`}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-gtm-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau lokasi..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gtm-charcoal placeholder-gtm-muted focus:outline-none focus:border-gtm-purple focus:ring-2 focus:ring-gtm-purple/15"
              />
            </div>
          </div>

          {/* 2-Column Warta Grid */}
          {filteredWarta.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="font-serif text-lg font-semibold text-gtm-purple">
                Belum ada warta yang sesuai
              </p>
              <p className="text-sm text-gtm-charcoal-soft mt-1">
                Coba pilih kategori lain atau tambahkan warta baru.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredWarta.map((item) => {
                const isExpanded = expandedId === item.id
                return (
                  <article
                    key={item.id}
                    className="card-surface p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold ${badgeStyles[item.category]}`}
                        >
                          {item.category}
                        </span>
                        <span className="text-xs sm:text-sm text-gtm-muted tabular-nums">
                          {item.dateLabel}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl font-bold text-gtm-charcoal leading-snug">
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

                      {can('warta:write') && (
                        <span className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => startEdit({ kind: 'warta', item })} title="Ubah warta" aria-label={`Ubah warta ${item.title}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-purple hover:bg-gtm-purple/10 transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => askDelete({ kind: 'warta', id: item.id, label: item.title })} title="Hapus warta" aria-label={`Hapus warta ${item.title}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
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
          )}
        </section>

        {/* Kelola Agenda (khusus pengurus) */}
        {can('warta:write') && (
          <section aria-label="Kelola Agenda Pekan Ini" className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-200">
              <div>
                <h2 className="font-serif text-xl font-bold text-gtm-purple">Kelola Agenda Pekan Ini</h2>
                <p className="text-xs sm:text-sm text-gtm-muted">Tampil di beranda dan halaman jemaat</p>
              </div>
              <button type="button" onClick={() => startEdit({ kind: 'agenda', item: null })} className="btn-primary inline-flex items-center gap-2 text-sm">
                <Plus className="w-4 h-4" />
                <span>Tambah Agenda</span>
              </button>
            </div>
            {agendaList.length === 0 ? (
              <p className="py-4 text-center text-sm text-gtm-muted">Belum ada agenda.</p>
            ) : (
              <div className="space-y-3">
                {agendaList.map((a) => (
                  <div key={a.id} className="rounded-xl bg-gtm-surface border border-gray-200 p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-gtm-charcoal leading-snug">{a.title}</h3>
                      <p className="text-xs sm:text-sm text-gtm-muted mt-0.5">
                        {a.dayShort} {a.dateNum} • {a.time} • {a.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => startEdit({ kind: 'agenda', item: a })} title="Ubah agenda" aria-label={`Ubah agenda ${a.title}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-purple hover:bg-gtm-purple/10 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => askDelete({ kind: 'agenda', id: a.id, label: a.title })} title="Hapus agenda" aria-label={`Hapus agenda ${a.title}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
