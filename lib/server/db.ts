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
  const [families, dues, warta, agenda, cash] = await db.batch<unknown>([
    db.prepare('SELECT * FROM families ORDER BY rowid'),
    db.prepare('SELECT * FROM dues_payments'),
    db.prepare('SELECT * FROM warta ORDER BY created_at DESC, rowid DESC'),
    db.prepare('SELECT * FROM agenda ORDER BY sort_order'),
    db.prepare("SELECT value FROM settings WHERE key = 'cash_base'"),
  ])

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
      cashBalance: state.cashBase + paidDues,
      paidDues,
      commissionCount: INITIAL_STATS.commissionCount,
      commissionLabel: INITIAL_STATS.commissionLabel,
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

export async function addFamily(input: Record<string, unknown>): Promise<AppState> {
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
  const dues = Math.trunc(Number(input.monthlyDues))
  const monthlyDues = Number.isFinite(dues) && dues > 0 && dues <= 100_000_000 ? dues : 50000

  // Kode KK dihitung di dalam satu pernyataan INSERT agar tidak pernah kembar.
  await getDb()
    .prepare(
      `INSERT INTO families (id, kk_code, family_name, member_count, region, whatsapp, monthly_dues)
       SELECT ?1,
              'KK-' || printf('%03d', COALESCE(MAX(CAST(SUBSTR(kk_code, 4) AS INTEGER)), 0) + 1),
              ?2, ?3, ?4, ?5, ?6
       FROM families`
    )
    .bind(`fam-${crypto.randomUUID()}`, familyName, memberCount, region, whatsapp, monthlyDues)
    .run()
  return getState()
}

export async function addWarta(input: Record<string, unknown>): Promise<AppState> {
  const category = WARTA_CATEGORIES.find((c) => c === input.category)
  if (!category) throw new ApiError(400, 'Kategori warta tidak valid.')
  const title = text(input.title, 'Judul', 150)
  const summary = text(input.summary, 'Isi warta', 2000)
  const dateLabel = text(input.dateLabel, 'Tanggal', 80, false) || 'Pekan Ini'
  const location = text(input.location, 'Lokasi', 120, false) || 'Gedung Gereja Silo Penanian'

  await getDb()
    .prepare(
      `INSERT INTO warta (id, category, date_label, title, summary, detail, location, issuer, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6, 'GTM Jemaat Silo Penanian', ?7)`
    )
    .bind(`warta-${crypto.randomUUID()}`, category, dateLabel, title, summary, location, Date.now())
    .run()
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
