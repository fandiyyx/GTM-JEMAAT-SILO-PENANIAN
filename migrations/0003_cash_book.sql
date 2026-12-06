-- Buku kas: pemasukan dan pengeluaran di luar iuran bulanan.
-- Saldo = saldo awal (settings.cash_base) + iuran lunas bulan berjalan + pemasukan - pengeluaran.
CREATE TABLE cash_transactions (
  id          TEXT PRIMARY KEY,
  tx_date     TEXT NOT NULL,                       -- format YYYY-MM-DD
  type        TEXT NOT NULL CHECK (type IN ('in', 'out')),
  category    TEXT NOT NULL,
  description TEXT NOT NULL,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  created_by  TEXT NOT NULL,
  created_at  INTEGER NOT NULL
);
CREATE INDEX idx_cash_date ON cash_transactions (tx_date DESC, created_at DESC);
