-- Skema awal portal GTM Jemaat Silo Penanian

CREATE TABLE users (
  username      TEXT PRIMARY KEY,
  display_name  TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('admin', 'bendahara', 'majelis')),
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

-- Pembatasan percobaan login (kunci = hash IP / IP+username)
CREATE TABLE login_attempts (
  key          TEXT PRIMARY KEY,
  count        INTEGER NOT NULL,
  first_at     INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE families (
  id           TEXT PRIMARY KEY,
  kk_code      TEXT NOT NULL UNIQUE,
  family_name  TEXT NOT NULL,
  member_count INTEGER NOT NULL CHECK (member_count BETWEEN 1 AND 50),
  region       TEXT NOT NULL,
  whatsapp     TEXT NOT NULL DEFAULT '',
  monthly_dues INTEGER NOT NULL CHECK (monthly_dues > 0)
);

CREATE TABLE dues_payments (
  period    TEXT NOT NULL,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  paid_date TEXT NOT NULL,
  PRIMARY KEY (period, family_id)
);

CREATE TABLE warta (
  id         TEXT PRIMARY KEY,
  category   TEXT NOT NULL CHECK (category IN ('Liturgi', 'Diakonia', 'Pembangunan', 'Kategorial')),
  date_label TEXT NOT NULL,
  title      TEXT NOT NULL,
  summary    TEXT NOT NULL,
  detail     TEXT NOT NULL,
  location   TEXT NOT NULL,
  issuer     TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_warta_created ON warta (created_at DESC);

CREATE TABLE agenda (
  id         TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  day_short  TEXT NOT NULL,
  date_num   TEXT NOT NULL,
  title      TEXT NOT NULL,
  time       TEXT NOT NULL,
  location   TEXT NOT NULL,
  leader     TEXT NOT NULL,
  notes      TEXT NOT NULL
);

CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
