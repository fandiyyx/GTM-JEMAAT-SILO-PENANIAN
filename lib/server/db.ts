import {
  DUES_PERIODS,
  INITIAL_STATS,
  type AgendaItem,
  type DuesPeriodKey,
  type FamilyRecord,
  type WartaCategory,
  type WartaItem,
} from '@/lib/church-data'
import type { AdminData, PortalSnapshot, PublicData } from '@/lib/portal-types'
import { CASH_CATEGORIES, type CashTransaction, type CashType } from '@/lib/cash'
import { ApiError } from '@/lib/server/errors'
import { getDb } from '@/lib/server/env'

const WARTA_CATEGORIES: WartaCategory[] = ['Liturgi', 'Diakonia', 'Pembangunan', 'Kategorial']

/** Potret seluruh data portal, dibaca dari D1 dalam satu kali batch. */
export interface AppState {
  families: FamilyRecord[]
  paidByPeriod: Record<DuesPeriodKey, Record<string, string>>
  wartaList: WartaItem[]
  agendaList: AgendaItem[]
  /** Saldo kas di luar iuran Desember 2026 (iuran bulan berjalan dihitung dari status lunas). */
  cashBase: number
  cashTx: CashTransaction[]
  cashTotalIn: number
  cashTotalOut: number
}

interface FamilyRow {
  id: string
  kk_code: string
  family_name: string
  member_count: number
  region: string
  whatsapp: string
  monthly_dues: number
}
interface CashRow {
  id: string
  tx_date: string
  type: CashType
  category: string
  description: string
  amount: number
  created_by: string
}
interface DuesRow {
  period: string
  family_id: string
  paid_date: string
}
interface WartaRow {
  id: string
  category: WartaCategory
  date_label: string
  title: string
  summary: string
  detail: string
  location: string
  issuer: string
}
interface AgendaRow {
  id: string
  day_short: string
  date_num: string
  title: string
  time: string
  location: string
  leader: string
  notes: string
}

export async function getState(): Promise<AppState> {
  const db = getDb()
  const [families, dues, warta, agenda, cash, cashTx, cashSums] = await db.batch<unknown>([
    db.prepare('SELECT * FROM families ORDER BY rowid'),
    db.prepare('SELECT * FROM dues_payments'),
    db.prepare('SELECT * FROM warta ORDER BY created_at DESC, rowid DESC'),
    db.prepare('SELECT * FROM agenda ORDER BY sort_order'),
    db.prepare("SELECT value FROM settings WHERE key = 'cash_base'"),
    db.prepare('SELECT * FROM cash_transactions ORDER BY tx_date DESC, created_at DESC, rowid DESC LIMIT 500'),
    db.prepare('SELECT type, COALESCE(SUM(amount), 0) AS total FROM cash_transactions GROUP BY type'),
  ])
  const sums = cashSums.results as Array<{ type: CashType; total: number }>

  const paidByPeriod = {} as AppState['paidByPeriod']
  for (const p of DUES_PERIODS) paidByPeriod[p] = {}
  for (const r of dues.results as DuesRow[]) {
    ;(paidByPeriod[r.period as DuesPeriodKey] ??= {})[r.family_id] = r.paid_date
  }

  return {
    families: (families.results as FamilyRow[]).map((r) => ({
      id: r.id,
      kkCode: r.kk_code,
      familyName: r.family_name,
      memberCount: r.member_count,
      region: r.region,
      whatsapp: r.whatsapp,
      monthlyDues: r.monthly_dues,
    })),
    paidByPeriod,
    wartaList: (warta.results as WartaRow[]).map((r) => ({
      id: r.id,
      category: r.category,
      dateLabel: r.date_label,
      title: r.title,
      summary: r.summary,
      detail: r.detail,
      location: r.location,
      issuer: r.issuer,
    })),
    agendaList: (agenda.results as AgendaRow[]).map((r) => ({
      id: r.id,
      dayShort: r.day_short,
      dateNum: r.date_num,
      title: r.title,
      time: r.time,
      location: r.location,
      leader: r.leader,
      notes: r.notes,
    })),
    cashBase: Number((cash.results[0] as { value: string } | undefined)?.value ?? 0),
    cashTx: (cashTx.results as CashRow[]).map((r) => ({
      id: r.id,
      date: r.tx_date,
      type: r.type,
      category: r.category,
      description: r.description,
      amount: r.amount,
      createdBy: r.created_by,
    })),
    cashTotalIn: Number(sums.find((r) => r.type === 'in')?.total ?? 0),
    cashTotalOut: Number(sums.find((r) => r.type === 'out')?.total ?? 0),
  }
}

/* ---------- Tampilan data ---------- */

export function buildPublicData(state: AppState): PublicData {
  const duesSummary = {} as PublicData['duesSummary']
  for (const period of DUES_PERIODS) {
    const paid = state.paidByPeriod[period] ?? {}
    duesSummary[period] = {
      totalCount: state.families.length,
      paidCount: state.families.filter((f) => Boolean(paid[f.id])).length,
    }
  }
  return {
    wartaList: state.wartaList,
    agendaList: state.agendaList,
    stats: {
      kkCount: state.families.length,
      memberCount: state.families.reduce((sum, f) => sum + f.memberCount, 0),
      sundayTime: INITIAL_STATS.sundayTime,
      churchLocation: INITIAL_STATS.churchLocation,
      commissionCount: INITIAL_STATS.commissionCount,
      commissionLabel: INITIAL_STATS.commissionLabel,
    },
    duesSummary,
  }
}

export function buildAdminData(state: AppState): AdminData {
  const decPaid = state.paidByPeriod['Desember 2026'] ?? {}
  const paidDues = state.families.reduce(
    (sum, f) => (decPaid[f.id] ? sum + f.monthlyDues : sum),
    0
  )
  return {
    families: state.families,
    paidByPeriod: state.paidByPeriod,
    stats: {
      kkCount: state.families.length,
      memberCount: state.families.reduce((sum, f) => sum + f.memberCount, 0),
      sundayTime: INITIAL_STATS.sundayTime,
      churchLocation: INITIAL_STATS.churchLocation,
      cashBalance: state.cashBase + paidDues + state.cashTotalIn - state.cashTotalOut,
      paidDues,
      commissionCount: INITIAL_STATS.commissionCount,
      commissionLabel: INITIAL_STATS.commissionLabel,
    },
    cash: {
      openingBalance: state.cashBase,
      duesIncome: paidDues,
      totalIn: state.cashTotalIn,
      totalOut: state.cashTotalOut,
      transactions: state.cashTx,
    },
  }
}

export function snapshot(state: AppState): PortalSnapshot {
  return { public: buildPublicData(state), admin: buildAdminData(state) }
}

/* ---------- Validasi input ---------- */

function text(value: unknown, field: string, max: number, required = true): string {
  const str = typeof value === 'string' ? value.trim() : ''
  if (required && !str) throw new ApiError(400, `${field} wajib diisi.`)
  if (str.length > max) throw new ApiError(400, `${field} maksimal ${max} karakter.`)
  return str
}

/* ---------- Mutasi ---------- */

function parseFamily(input: Record<string, unknown>) {
  const familyName = text(input.familyHead, 'Nama keluarga', 120)
  const region = text(input.region, 'Wilayah', 40)
  const memberCount = Math.trunc(Number(input.memberCount))
  if (!Number.isFinite(memberCount) || memberCount < 1 || memberCount > 50) {
    throw new ApiError(400, 'Jumlah anggota harus 1–50.')
  }
  const whatsapp = text(input.whatsapp, 'Nomor WhatsApp', 20, false)
  if (whatsapp && !/^[0-9+\-\s]{8,20}$/.test(whatsapp)) {
    throw new ApiError(400, 'Nomor WhatsApp tidak valid.')
  }
  const dues = input.monthlyDues === undefined ? 50000 : Math.trunc(Number(input.monthlyDues))
  if (!Number.isFinite(dues) || dues < 1 || dues > 100_000_000) {
    throw new ApiError(400, 'Iuran bulanan tidak valid.')
  }
  return { familyName, region, memberCount, whatsapp, monthlyDues: dues }
}

export async function addFamily(input: Record<string, unknown>): Promise<AppState> {
  const f = parseFamily(input)
  // Kode KK dihitung di dalam satu pernyataan INSERT agar tidak pernah kembar.
  await getDb()
    .prepare(
      `INSERT INTO families (id, kk_code, family_name, member_count, region, whatsapp, monthly_dues)
       SELECT ?1,
              'KK-' || printf('%03d', COALESCE(MAX(CAST(SUBSTR(kk_code, 4) AS INTEGER)), 0) + 1),
              ?2, ?3, ?4, ?5, ?6
       FROM families`
    )
    .bind(`fam-${crypto.randomUUID()}`, f.familyName, f.memberCount, f.region, f.whatsapp, f.monthlyDues)
    .run()
  return getState()
}

export async function updateFamily(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID keluarga', 80)
  const f = parseFamily(input)
  const res = await getDb()
    .prepare(
      `UPDATE families SET family_name = ?2, member_count = ?3, region = ?4, whatsapp = ?5, monthly_dues = ?6
       WHERE id = ?1`
    )
    .bind(id, f.familyName, f.memberCount, f.region, f.whatsapp, f.monthlyDues)
    .run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Keluarga tidak ditemukan.')
  return getState()
}

/** Menghapus KK beserta seluruh catatan iuran miliknya (satu transaksi). */
export async function deleteFamily(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID keluarga', 80)
  const db = getDb()
  const [, res] = await db.batch<unknown>([
    db.prepare('DELETE FROM dues_payments WHERE family_id = ?1').bind(id),
    db.prepare('DELETE FROM families WHERE id = ?1').bind(id),
  ])
  if (res.meta.changes === 0) throw new ApiError(404, 'Keluarga tidak ditemukan.')
  return getState()
}

export async function addWarta(input: Record<string, unknown>): Promise<AppState> {
  const w = parseWarta(input)
  await getDb()
    .prepare(
      `INSERT INTO warta (id, category, date_label, title, summary, detail, location, issuer, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6, 'GTM Jemaat Silo Penanian', ?7)`
    )
    .bind(`warta-${crypto.randomUUID()}`, w.category, w.dateLabel, w.title, w.summary, w.location, Date.now())
    .run()
  return getState()
}

function parseWarta(input: Record<string, unknown>) {
  const category = WARTA_CATEGORIES.find((c) => c === input.category)
  if (!category) throw new ApiError(400, 'Kategori warta tidak valid.')
  return {
    category,
    title: text(input.title, 'Judul', 150),
    summary: text(input.summary, 'Isi warta', 2000),
    dateLabel: text(input.dateLabel, 'Tanggal', 80, false) || 'Pekan Ini',
    location: text(input.location, 'Lokasi', 120, false) || 'Gedung Gereja Silo Penanian',
  }
}

export async function updateWarta(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID warta', 80)
  const w = parseWarta(input)
  const res = await getDb()
    .prepare(
      `UPDATE warta SET category = ?2, date_label = ?3, title = ?4, summary = ?5, detail = ?5, location = ?6
       WHERE id = ?1`
    )
    .bind(id, w.category, w.dateLabel, w.title, w.summary, w.location)
    .run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Warta tidak ditemukan.')
  return getState()
}

export async function deleteWarta(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID warta', 80)
  const res = await getDb().prepare('DELETE FROM warta WHERE id = ?1').bind(id).run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Warta tidak ditemukan.')
  return getState()
}

/* ---------- Agenda ---------- */

function parseAgenda(input: Record<string, unknown>) {
  return {
    dayShort: text(input.dayShort, 'Hari', 10).toUpperCase(),
    dateNum: text(input.dateNum, 'Tanggal', 6),
    title: text(input.title, 'Judul agenda', 150),
    time: text(input.time, 'Waktu', 60),
    location: text(input.location, 'Lokasi', 120),
    leader: text(input.leader, 'Pelayan', 120, false) || 'Majelis Bertugas',
    notes: text(input.notes, 'Catatan', 600, false),
  }
}

export async function addAgenda(input: Record<string, unknown>): Promise<AppState> {
  const a = parseAgenda(input)
  await getDb()
    .prepare(
      `INSERT INTO agenda (id, sort_order, day_short, date_num, title, time, location, leader, notes)
       SELECT ?1, COALESCE(MAX(sort_order), -1) + 1, ?2, ?3, ?4, ?5, ?6, ?7, ?8 FROM agenda`
    )
    .bind(`agenda-${crypto.randomUUID()}`, a.dayShort, a.dateNum, a.title, a.time, a.location, a.leader, a.notes)
    .run()
  return getState()
}

export async function updateAgenda(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID agenda', 80)
  const a = parseAgenda(input)
  const res = await getDb()
    .prepare(
      `UPDATE agenda SET day_short = ?2, date_num = ?3, title = ?4, time = ?5, location = ?6, leader = ?7, notes = ?8
       WHERE id = ?1`
    )
    .bind(id, a.dayShort, a.dateNum, a.title, a.time, a.location, a.leader, a.notes)
    .run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Agenda tidak ditemukan.')
  return getState()
}

export async function deleteAgenda(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID agenda', 80)
  const res = await getDb().prepare('DELETE FROM agenda WHERE id = ?1').bind(id).run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Agenda tidak ditemukan.')
  return getState()
}

export async function toggleDues(input: Record<string, unknown>): Promise<AppState> {
  const period = DUES_PERIODS.find((p) => p === input.period)
  if (!period) throw new ApiError(400, 'Periode iuran tidak valid.')
  const familyId = text(input.familyId, 'ID keluarga', 80)
  const db = getDb()

  const family = await db.prepare('SELECT 1 AS ok FROM families WHERE id = ?1').bind(familyId).first()
  if (!family) throw new ApiError(404, 'Keluarga tidak ditemukan.')

  const removed = await db
    .prepare('DELETE FROM dues_payments WHERE period = ?1 AND family_id = ?2')
    .bind(period, familyId)
    .run()
  if (removed.meta.changes === 0) {
    const today = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Makassar',
    })
    await db
      .prepare('INSERT OR IGNORE INTO dues_payments (period, family_id, paid_date) VALUES (?1, ?2, ?3)')
      .bind(period, familyId, today)
      .run()
  }
  return getState()
}

/* ---------- Buku kas ---------- */

function money(value: unknown, field: string, max: number, allowZero = false): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isInteger(n) || n < (allowZero ? 0 : 1) || n > max) {
    throw new ApiError(400, `${field} tidak valid.`)
  }
  return n
}

export async function addCash(input: Record<string, unknown>, username: string): Promise<AppState> {
  const type: CashType | undefined = input.type === 'in' || input.type === 'out' ? input.type : undefined
  if (!type) throw new ApiError(400, 'Jenis transaksi tidak valid.')
  const category = CASH_CATEGORIES[type].find((c) => c === input.category)
  if (!category) throw new ApiError(400, 'Kategori tidak valid.')
  const date = text(input.date, 'Tanggal', 10)
  const parsed = new Date(`${date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new ApiError(400, 'Tanggal tidak valid.')
  }
  const description = text(input.description, 'Keterangan', 150)
  const amount = money(input.amount, 'Jumlah', 10_000_000_000)

  await getDb()
    .prepare(
      `INSERT INTO cash_transactions (id, tx_date, type, category, description, amount, created_by, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
    )
    .bind(`cash-${crypto.randomUUID()}`, date, type, category, description, amount, username, Date.now())
    .run()
  return getState()
}

export async function deleteCash(input: Record<string, unknown>): Promise<AppState> {
  const id = text(input.id, 'ID transaksi', 80)
  const res = await getDb().prepare('DELETE FROM cash_transactions WHERE id = ?1').bind(id).run()
  if (res.meta.changes === 0) throw new ApiError(404, 'Transaksi tidak ditemukan.')
  return getState()
}

export async function setOpeningBalance(input: Record<string, unknown>): Promise<AppState> {
  const value = money(input.openingBalance, 'Saldo awal', 1_000_000_000_000, true)
  await getDb()
    .prepare(
      `INSERT INTO settings (key, value) VALUES ('cash_base', ?1)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    )
    .bind(String(value))
    .run()
  return getState()
}
