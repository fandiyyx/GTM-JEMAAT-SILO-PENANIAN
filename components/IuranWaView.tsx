"use client"

import { useState } from 'react'
import {
  Check,
  AlertCircle,
  Copy,
  MessageCircle,
  RotateCcw,
  CheckCircle2,
  Search,
  Pencil,
  Trash2,
} from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { DUES_PERIODS, type DuesPeriodKey } from '@/lib/church-data'

function formatRupiah(amount: number) {
  return `Rp ${amount.toLocaleString('id-ID')}`
}

export function IuranWaView() {
  const { families, paidByPeriod, toggleDuesStatus, openWaReminder, showToast, can, startEdit, askDelete } =
    usePortal()
  const canEdit = can('dues:write')
  const canManage = can('families:write')
  const [period, setPeriod] = useState<DuesPeriodKey>('Desember 2026')
  const [searchQuery, setSearchQuery] = useState('')

  const paidMap = paidByPeriod[period] ?? {}

  const filteredFamilies = families.filter((fam) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      fam.familyName.toLowerCase().includes(q) ||
      fam.kkCode.toLowerCase().includes(q) ||
      fam.region.toLowerCase().includes(q)
    )
  })

  const paidFamilies = filteredFamilies.filter((fam) => Boolean(paidMap[fam.id]))
  const unpaidFamilies = filteredFamilies.filter((fam) => !paidMap[fam.id])

  const allPaidCount = families.filter((fam) => Boolean(paidMap[fam.id])).length
  const allUnpaidFamilies = families.filter((fam) => !paidMap[fam.id])
  const targetTotal = families.reduce((sum, fam) => sum + fam.monthlyDues, 0)
  const collectedTotal = families.reduce(
    (sum, fam) => (paidMap[fam.id] ? sum + fam.monthlyDues : sum),
    0
  )
  const progressPercent = targetTotal > 0 ? Math.round((collectedTotal / targetTotal) * 100) : 0

  const handleCopyRecap = async () => {
    const lines = [
      `REKAP IURAN BULANAN GTM JEMAAT SILO PENANIAN`,
      `Periode: ${period}`,
      `Target: ${formatRupiah(targetTotal)} (${families.length} KK)`,
      `Terkumpul: ${formatRupiah(collectedTotal)} (${progressPercent}%)`,
      ``,
      `Sudah Membayar (${allPaidCount} KK):`,
      ...families
        .filter((f) => Boolean(paidMap[f.id]))
        .map(
          (f, i) =>
            `${i + 1}. ${f.familyName} (${f.kkCode}) - ${formatRupiah(f.monthlyDues)} [Lunas ${paidMap[f.id]}]`
        ),
      ``,
      `Belum Membayar (${allUnpaidFamilies.length} KK):`,
      ...(allUnpaidFamilies.length === 0
        ? ['- Semua KK telah melunasi iuran periode ini.']
        : allUnpaidFamilies.map(
            (f, i) => `${i + 1}. ${f.familyName} (${f.kkCode}) - ${formatRupiah(f.monthlyDues)}`
          )),
    ]

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      showToast(`Rekap iuran periode ${period} berhasil disalin.`)
    } catch {
      showToast(`Rekap iuran periode ${period} siap disalin.`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-gray-200">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gtm-purple leading-tight">
              Iuran Bulanan KK &amp; Pengingat WA
            </h1>
            <p className="text-sm sm:text-base text-gtm-muted mt-1">
              Pantau iuran bulanan keluarga, tandai lunas, atau kirim pengingat WhatsApp
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as DuesPeriodKey)}
              aria-label="Pilih periode iuran"
              className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gtm-charcoal focus:outline-none focus:border-gtm-purple focus:ring-2 focus:ring-gtm-purple/15"
            >
              {DUES_PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={allUnpaidFamilies.length === 0}
              onClick={() =>
                openWaReminder({
                  mode: 'batch',
                  period,
                  families: allUnpaidFamilies,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gtm-green hover:bg-gtm-green-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim WA Massal</span>
            </button>

            <button
              type="button"
              onClick={handleCopyRecap}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-gtm-charcoal text-sm font-semibold transition-colors"
            >
              <Copy className="w-4 h-4 text-gtm-purple" />
              <span>Salin Rekap</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Cards */}
        <section aria-label="Ringkasan Iuran Bulanan">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="card-surface p-5 sm:p-6">
              <span className="block text-xs font-semibold text-gtm-muted uppercase tracking-wide">
                Target Iuran
              </span>
              <div className="mt-2 text-2xl font-bold text-gtm-purple tabular-nums">
                {formatRupiah(targetTotal)}
              </div>
              <p className="mt-1 text-sm text-gtm-muted">Dari {families.length} KK terdaftar</p>
            </div>

            <div className="card-surface p-5 sm:p-6">
              <span className="block text-xs font-semibold text-gtm-muted uppercase tracking-wide">
                Total Terkumpul
              </span>
              <div className="mt-2 text-2xl font-bold text-gtm-green tabular-nums">
                {formatRupiah(collectedTotal)}
              </div>
              <p className="mt-1 text-sm text-gtm-muted tabular-nums">
                {progressPercent}% tercapai ({period})
              </p>
            </div>

            <div className="card-surface p-5 sm:p-6">
              <span className="block text-xs font-semibold text-gtm-muted uppercase tracking-wide">
                Sudah Membayar
              </span>
              <div className="mt-2 text-2xl font-bold text-gtm-purple tabular-nums">
                {allPaidCount} KK
              </div>
              <p className="mt-1 text-sm font-medium text-gtm-green">Status lunas</p>
            </div>

            <div className="card-surface p-5 sm:p-6">
              <span className="block text-xs font-semibold text-gtm-red uppercase tracking-wide">
                Belum Membayar
              </span>
              <div className="mt-2 text-2xl font-bold text-gtm-red tabular-nums">
                {allUnpaidFamilies.length} KK
              </div>
              <p className="mt-1 text-sm text-gtm-red/85">Perlu pengingat WA</p>
            </div>
          </div>
        </section>

        {/* Simple Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-gtm-charcoal-soft">
            <span className="font-semibold text-gtm-purple">Progres {period}:</span>
            <div className="w-40 h-2.5 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gtm-green transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-bold text-gtm-green tabular-nums">{progressPercent}%</span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gtm-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama keluarga atau kode KK..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gtm-charcoal placeholder-gtm-muted focus:outline-none focus:border-gtm-purple focus:ring-2 focus:ring-gtm-purple/15"
            />
          </div>
        </div>

        {/* 2-Column Split: Sudah Membayar vs Belum Membayar */}
        <section className="grid lg:grid-cols-2 gap-6 items-start">
          {/* Left: Sudah Membayar */}
          <div className="card-surface p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gtm-green/10 text-gtm-green flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-gtm-purple">
                    Sudah Membayar (Lunas)
                  </h2>
                  <p className="text-xs sm:text-sm text-gtm-muted">
                    Keluarga yang telah melunasi iuran
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-gtm-green/10 text-gtm-green text-xs font-bold tabular-nums shrink-0">
                {paidFamilies.length} KK
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {paidFamilies.length === 0 ? (
                <p className="py-6 text-center text-sm text-gtm-muted">
                  Tidak ada data pembayaran lunas yang sesuai pencarian.
                </p>
              ) : (
                paidFamilies.map((fam) => (
                  <div
                    key={fam.id}
                    className="rounded-xl bg-gtm-surface border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-gtm-charcoal leading-snug">
                        {fam.familyName}
                      </h3>
                      <p className="text-xs sm:text-sm text-gtm-muted mt-1 tabular-nums">
                        {fam.kkCode} • {formatRupiah(fam.monthlyDues)} • Lunas {paidMap[fam.id]}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-gtm-green/10 text-gtm-green text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Lunas
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => toggleDuesStatus(period, fam.id)}
                          title="Batalkan status lunas"
                          className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10 transition-colors"
                          aria-label={`Ubah status ${fam.familyName} menjadi belum bayar`}
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}

{canManage && (
  <>
    <button type="button" onClick={() => startEdit({ kind: 'family', item: fam })} title="Ubah data KK" aria-label={`Ubah data ${fam.familyName}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-purple hover:bg-gtm-purple/10 transition-colors">
      <Pencil className="w-4 h-4" />
    </button>
    <button type="button" onClick={() => askDelete({ kind: 'family', id: fam.id, label: fam.familyName })} title="Hapus KK" aria-label={`Hapus ${fam.familyName}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10 transition-colors">
      <Trash2 className="w-4 h-4" />
    </button>
  </>
)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Belum Membayar */}
          <div className="card-surface p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gtm-red/10 text-gtm-red flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-gtm-purple">
                    Belum Membayar
                  </h2>
                  <p className="text-xs sm:text-sm text-gtm-muted">
                    Keluarga yang belum tercatat lunas
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-gtm-red/10 text-gtm-red text-xs font-bold tabular-nums shrink-0">
                {unpaidFamilies.length} KK
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {unpaidFamilies.length === 0 ? (
                <div className="rounded-xl bg-gtm-green/10 border border-gtm-green/25 p-6 text-center text-sm font-medium text-gtm-green">
                  Puji Tuhan! Seluruh KK telah melunasi iuran {period}.
                </div>
              ) : (
                unpaidFamilies.map((fam) => (
                  <div
                    key={fam.id}
                    className="rounded-xl bg-gtm-surface border border-gray-200 p-4 flex flex-col gap-3"
                  >
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-gtm-charcoal leading-snug">
                        {fam.familyName}
                      </h3>
                      <p className="text-xs sm:text-sm text-gtm-muted mt-1 tabular-nums">
                        {fam.kkCode} • {formatRupiah(fam.monthlyDues)} • WA: {fam.whatsapp || 'belum diisi'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!fam.whatsapp}
                        onClick={() =>
                          openWaReminder({
                            mode: 'single',
                            period,
                            families: [fam],
                          })
                        }
                        className="disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gtm-green hover:bg-gtm-green-hover text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Ingatkan WA</span>
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => toggleDuesStatus(period, fam.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gtm-purple hover:bg-gtm-purple-soft text-white text-xs sm:text-sm font-semibold transition-colors"
                        >
                          <Check className="w-4 h-4" />
                          <span>Tandai Lunas</span>
                        </button>
                      )}

{canManage && (
  <>
    <button type="button" onClick={() => startEdit({ kind: 'family', item: fam })} title="Ubah data KK" aria-label={`Ubah data ${fam.familyName}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-purple hover:bg-gtm-purple/10 transition-colors">
      <Pencil className="w-4 h-4" />
    </button>
    <button type="button" onClick={() => askDelete({ kind: 'family', id: fam.id, label: fam.familyName })} title="Hapus KK" aria-label={`Hapus ${fam.familyName}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10 transition-colors">
      <Trash2 className="w-4 h-4" />
    </button>
  </>
)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
