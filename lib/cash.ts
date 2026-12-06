/** Kategori buku kas. Aman dipakai di client maupun server. */
export type CashType = 'in' | 'out'

export const CASH_CATEGORIES: Record<CashType, string[]> = {
  in: ['Persembahan', 'Sumbangan', 'Iuran (lain)', 'Lain-lain'],
  out: ['Operasional', 'Diakonia', 'Pembangunan', 'Kegiatan', 'Lain-lain'],
}

export interface CashTransaction {
  id: string
  date: string
  type: CashType
  category: string
  description: string
  amount: number
  createdBy: string
}

export interface CashBook {
  /** Saldo awal yang diatur pengurus (di luar iuran bulan berjalan). */
  openingBalance: number
  /** Iuran lunas bulan berjalan; dihitung otomatis dari status iuran. */
  duesIncome: number
  totalIn: number
  totalOut: number
  /** Transaksi terbaru (maksimal 500). */
  transactions: CashTransaction[]
}
