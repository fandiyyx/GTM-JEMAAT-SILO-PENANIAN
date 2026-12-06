# Setup Cloudflare Pages + D1 + Login Pengurus

Database = Cloudflare D1 (SQLite): KK, iuran, warta, agenda, akun pengurus, dan pembatasan login.
Kata sandi disimpan sebagai hash PBKDF2, bukan teks asli. Skema ada di `migrations/`.
Akun admin pertama dibuat dengan skrip `setup:auth` yang menulis **hash-nya langsung ke D1**
(tidak ada kata sandi yang disimpan sebagai secret/variabel).

## 1. Pengembangan lokal
1. `npm install` (butuh file `.npmrc` berisi `legacy-peer-deps=true`)
2. Salin `.dev.vars.example` menjadi `.dev.vars` (isi `SESSION_SECRET`, acak, min. 32 karakter).
3. `npm run db:migrate:local` → membuat tabel + data contoh di D1 lokal (folder `.wrangler/`).
4. `npm run setup:auth:local` → isi username, nama, dan kata sandi admin (input kata sandi tersembunyi).
5. `npm run dev` → buka http://localhost:3000/masuk.

Uji versi Cloudflare asli secara lokal: `npm run preview`.

## 2. Deploy ke Cloudflare Pages
Semua perintah dijalankan dari folder proyek. Login dulu: `npx wrangler login`.

1. **Buat database D1:** `npx wrangler d1 create gtm-silo-db`
   → salin `database_id` yang muncul ke `wrangler.toml` (menggantikan `00000000-...`).
2. **Buat tabel di database asli:** `npm run db:migrate:remote`
   (ingin mulai tanpa data contoh? hapus `migrations/0002_sample_data.sql` dulu).
3. **Buat project Pages:** `npx wrangler pages project create gtm-silo-penanian --production-branch main`
4. **Pasang SESSION_SECRET** (kunci penanda tangan cookie login; dibuat acak, tidak perlu Anda lihat):
   `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))" | npx wrangler pages secret put SESSION_SECRET --project-name gtm-silo-penanian`
5. **Buat akun admin di database asli:** `npm run setup:auth`
6. **Deploy:** `npm run deploy` (atau hubungkan repo Git; build command `npx @cloudflare/next-on-pages`,
   output `.vercel/output/static`, Node 20+).
7. Buka `/masuk`, login dengan akun admin tadi, lalu buat akun bendahara/majelis di menu **Pengurus**.

## Peran
| Peran | Boleh |
|---|---|
| Admin | Semua, termasuk kelola akun pengurus |
| Bendahara | Lihat data, tandai iuran lunas / batal |
| Majelis | Lihat data, tambah KK, terbitkan warta |

## Catatan
- Lupa sandi admin: jalankan lagi `npm run setup:auth` dengan username yang sama → kata sandi diganti.
- Perubahan skema berikutnya: tambah file `migrations/0003_*.sql`, lalu jalankan `db:migrate:*` lagi.
- R2 belum dipakai. Rencananya untuk menyimpan foto upload (belum ada fitur itu).
