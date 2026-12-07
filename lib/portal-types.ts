import type { Brand } from '@/lib/brand'
import type { CashBook } from '@/lib/cash'
import type {
  AgendaItem,
  DuesPeriodKey,
  FamilyRecord,
  WartaItem,
} from '@/lib/church-data'

/** Data yang boleh dilihat siapa saja (tanpa nama KK, nomor WA, atau saldo kas). */
export interface PublicData {
  brand: Brand
  wartaList: WartaItem[]
  agendaList: AgendaItem[]
  stats: {
    kkCount: number
    memberCount: number
    sundayTime: string
    churchLocation: string
    commissionCount: number
    commissionLabel: string
  }
  /** Hanya angka agregat per periode, tanpa identitas keluarga. */
  duesSummary: Record<DuesPeriodKey, { paidCount: number; totalCount: number }>
}

export interface AdminStats {
  kkCount: number
  memberCount: number
  sundayTime: string
  churchLocation: string
  cashBalance: number
  paidDues: number
  commissionCount: number
  commissionLabel: string
}

/** Data pengurus: hanya dikirim ke browser setelah login. */
export interface AdminData {
  families: FamilyRecord[]
  paidByPeriod: Record<DuesPeriodKey, Record<string, string>>
  stats: AdminStats
  cash: CashBook
}

export interface PortalSnapshot {
  public: PublicData
  admin: AdminData
}
