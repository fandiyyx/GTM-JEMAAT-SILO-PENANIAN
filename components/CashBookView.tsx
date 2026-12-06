"use client"

import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownCircle, ArrowUpCircle, Landmark, Pencil, Trash2, Wallet } from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { inputClass } from '@/components/PortalModals'
import { CASH_CATEGORIES, type CashType } from '@/lib/cash'

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`
const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5'

function todayMakassar() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' })
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function monthLabel(ym: string) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function CashBookView() {
  const { cash, adminStats, can, cashAction } = usePortal()
  const canWrite = can('cash:write')

  const [type, setType] = useState<CashType>('out')
  const [date, setDate] = useState(todayMakassar())
  const [category, setCategory] = useState(CASH_CATEGORIES.out[0])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [month, setMonth] = useState('semua')
  const [editingOpening, setEditingOpening] = useState(false)
  const [opening, setOpening] = useState('')
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const months = useMemo(
    () => Array.from(new Set((cash?.transactions ?? []).map((t) => t.date.slice(0, 7)))),
    [cash]
  )

  if (!cash || !adminStats) return null

  const rows = cash.transactions.filter((t) => month === 'semua' || t.date.startsWith(month))
  const rowsIn = rows.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0)
  const rowsOut = rows.filter((t) => t.type === 'out').reduce((s, t) => s + t.amount, 0)

  const changeType = (next: CashType) => {
    setType(next)
    setCategory(CASH_CATEGORIES[next][0])
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const ok = await cashAction(
      'POST',
      { type, date, category, description, amount: Number(amount) },
      'Transaksi dicatat di buku kas.'
    )
    setBusy(false)
    if (ok) {
      setDescription('')
      setAmount('')
    }
  }

  const saveOpening = async () => {
    const ok = await cashAction('PATCH', { openingBalance: Number(opening) }, 'Saldo awal diperbarui.')
    if (ok) setEditingOpening(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="pb-6 border-b border-gray-200">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gtm-purple">Buku Kas Jemaat</h1>
          <p className="text-sm sm:text-base text-gtm-muted mt-1">
            Catatan pemasukan dan pengeluaran. Saldo dihitung otomatis.
          </p>
        </div>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5 col-span-2 lg:col-span-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-gtm-muted uppercase tracking-wide">
              <Wallet className="w-4 h-4" /> Saldo Kas
            </span>
            <div className="mt-2 text-2xl font-bold text-gtm-purple tabular-nums">{rupiah(adminStats.cashBalance)}</div>
          </div>
          <div className="card-surface p-5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-gtm-muted uppercase tracking-wide">
              <ArrowDownCircle className="w-4 h-4 text-gtm-green" /> Total Pemasukan
            </span>
            <div className="mt-2 text-xl font-bold text-gtm-green tabular-nums">{rupiah(cash.totalIn)}</div>
          </div>
          <div className="card-surface p-5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-gtm-muted uppercase tracking-wide">
              <ArrowUpCircle className="w-4 h-4 text-gtm-red" /> Total Pengeluaran
            </span>
            <div className="mt-2 text-xl font-bold text-gtm-red tabular-nums">{rupiah(cash.totalOut)}</div>
          </div>
          <div className="card-surface p-5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-gtm-muted uppercase tracking-wide">
              <Landmark className="w-4 h-4" /> Iuran Bulan Ini
            </span>
            <div className="mt-2 text-xl font-bold text-gtm-charcoal tabular-nums">{rupiah(cash.duesIncome)}</div>
            <p className="text-xs text-gtm-muted mt-1">Otomatis dari status lunas</p>
          </div>
        </section>

        <section className="card-surface p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="block text-xs font-semibold text-gtm-muted uppercase tracking-wide">Saldo Awal</span>
            {editingOpening ? (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={opening}
                  onChange={(e) => setOpening(e.target.value)}
                  className={`${inputClass} w-52`}
                  aria-label="Saldo awal"
                />
                <button type="button" onClick={saveOpening} className="btn-primary text-sm">
                  Simpan
                </button>
                <button type="button" onClick={() => setEditingOpening(false)} className="btn-secondary text-sm">
                  Batal
                </button>
              </div>
            ) : (
              <div className="mt-1 text-lg font-bold text-gtm-charcoal tabular-nums">{rupiah(cash.openingBalance)}</div>
            )}
          </div>
          {canWrite && !editingOpening && (
            <button
              type="button"
              onClick={() => {
                setOpening(String(cash.openingBalance))
                setEditingOpening(true)
              }}
              className="btn-secondary inline-flex items-center gap-2 text-sm"
            >
              <Pencil className="w-4 h-4" /> Ubah saldo awal
            </button>
          )}
        </section>

        {canWrite && (
          <section className="card-surface p-6">
            <h2 className="font-serif text-xl font-bold text-gtm-purple mb-4">Catat Transaksi</h2>
            <form onSubmit={submit} className="space-y-4">
              <div className="inline-flex rounded-xl border border-gray-200 overflow-hidden text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => changeType('in')}
                  className={`px-4 py-2 ${type === 'in' ? 'bg-gtm-green text-white' : 'bg-white text-gtm-charcoal-soft'}`}
                >
                  Pemasukan
                </button>
                <button
                  type="button"
                  onClick={() => changeType('out')}
                  className={`px-4 py-2 ${type === 'out' ? 'bg-gtm-red text-white' : 'bg-white text-gtm-charcoal-soft'}`}
                >
                  Pengeluaran
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Tanggal</label>
                  <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Kategori</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                    {CASH_CATEGORIES[type].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Jumlah (Rp)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Keterangan</label>
                <input
                  required
                  maxLength={150}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Persembahan ibadah Minggu"
                  className={inputClass}
                />
              </div>
              <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-60">
                {busy ? 'Menyimpan...' : 'Simpan Transaksi'}
              </button>
            </form>
          </section>
        )}

        <section className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200">
            <h2 className="font-serif text-xl font-bold text-gtm-purple">Riwayat Transaksi</h2>
            <select value={month} onChange={(e) => setMonth(e.target.value)} className={`${inputClass} w-auto`} aria-label="Filter bulan">
              <option value="semua">Semua bulan</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </div>
          {rows.length > 0 && (
            <p className="text-sm text-gtm-charcoal-soft tabular-nums">
              Pada daftar ini: pemasukan <span className="font-semibold text-gtm-green">{rupiah(rowsIn)}</span>, pengeluaran{' '}
              <span className="font-semibold text-gtm-red">{rupiah(rowsOut)}</span>
            </p>
          )}
          {rows.length === 0 ? (
            <p className="py-6 text-center text-sm text-gtm-muted">Belum ada transaksi.</p>
          ) : (
            <div className="space-y-3">
              {rows.map((t) => (
                <div key={t.id} className="rounded-xl bg-gtm-surface border border-gray-200 p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-gtm-charcoal leading-snug">{t.description}</h3>
                    <p className="text-xs sm:text-sm text-gtm-muted mt-0.5">
                      {formatDate(t.date)} • {t.category} • dicatat {t.createdBy}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`font-bold tabular-nums text-sm sm:text-base ${t.type === 'in' ? 'text-gtm-green' : 'text-gtm-red'}`}>
                      {t.type === 'in' ? '+' : '−'} {rupiah(t.amount)}
                    </span>
                    {canWrite &&
                      (pendingDelete === t.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await cashAction('DELETE', { id: t.id }, 'Transaksi dihapus.')
                              setPendingDelete(null)
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-gtm-red text-white text-xs font-semibold"
                          >
                            Hapus?
                          </button>
                          <button type="button" onClick={() => setPendingDelete(null)} className="px-2.5 py-1.5 rounded-lg bg-gray-100 text-xs font-semibold">
                            Batal
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(t.id)}
                          title="Hapus transaksi"
                          aria-label={`Hapus transaksi ${t.description}`}
                          className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {cash.transactions.length >= 500 && (
            <p className="text-xs text-gtm-muted">Menampilkan 500 transaksi terbaru. Total di atas mencakup semua transaksi.</p>
          )}
        </section>
      </div>
    </div>
  )
}
