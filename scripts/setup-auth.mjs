#!/usr/bin/env node
/**
 * Membuat (atau mengganti kata sandi) akun ADMIN langsung di database D1.
 * Kata sandi di-hash di komputer Anda (PBKDF2, format sama dengan aplikasi);
 * yang dikirim ke D1 hanya hash-nya, bukan kata sandi asli.
 *
 *   npm run setup:auth:local   -> D1 lokal (untuk npm run dev)
 *   npm run setup:auth         -> D1 Cloudflare asli (--remote)
 *   node scripts/setup-auth.mjs --print -> hanya mencetak SQL untuk ditempel di D1 Console (dashboard)
 *
 * Non-interaktif (opsional): SETUP_USERNAME, SETUP_DISPLAY_NAME, SETUP_PASSWORD
 */
import { pbkdf2Sync, randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'

const DB_NAME = 'gtm-silo-db'
const TMP_SQL = '.setup-auth.tmp.sql'
const ITERATIONS = 100_000 // sama dengan aplikasi (batas PBKDF2 di Cloudflare Workers)

const target = process.argv.includes('--local') ? '--local' : '--remote'
const printOnly = process.argv.includes('--print')

function askHidden(question) {
  return new Promise((resolve) => {
    process.stdout.write(question)
    const stdin = process.stdin
    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')
    let buf = ''
    const onData = (chunk) => {
      for (const c of chunk) {
        if (c === '\u0003') process.exit(130) // Ctrl+C
        if (c === '\r' || c === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.removeListener('data', onData)
          process.stdout.write('\n')
          return resolve(buf)
        }
        buf = c === '\u007f' || c === '\b' ? buf.slice(0, -1) : buf + c
      }
    }
    stdin.on('data', onData)
  })
}

async function collect() {
  let { SETUP_USERNAME: username, SETUP_DISPLAY_NAME: displayName, SETUP_PASSWORD: password } = process.env
  if (!username || !password) {
    if (!process.stdin.isTTY) {
      console.error('Jalankan di terminal interaktif, atau isi SETUP_USERNAME dan SETUP_PASSWORD.')
      process.exit(1)
    }
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    username = (await rl.question('Username admin [admin]: ')).trim() || 'admin'
    displayName = (await rl.question('Nama tampilan [Admin]: ')).trim() || 'Admin'
    rl.close()
    password = await askHidden('Kata sandi (min. 10 karakter): ')
    const again = await askHidden('Ulangi kata sandi: ')
    if (password !== again) fail('Kata sandi tidak sama.')
  }
  username = username.trim().toLowerCase()
  displayName = (displayName || 'Admin').trim().slice(0, 60)
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) fail('Username harus 3-32 karakter: huruf kecil, angka, titik, strip, atau garis bawah.')
  if (password.length < 10 || password.length > 128) fail('Kata sandi harus 10-128 karakter.')
  return { username, displayName, password }
}

function fail(message) {
  console.error(`\nGagal: ${message}`)
  process.exit(1)
}

function hashPassword(password) {
  const salt = randomBytes(16)
  const hash = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256')
  return `pbkdf2-sha256$${ITERATIONS}$${salt.toString('base64url')}$${hash.toString('base64url')}`
}

const q = (s) => `'${String(s).replace(/'/g, "''")}'`

const { username, displayName, password } = await collect()
const sql = `INSERT INTO users (username, display_name, role, password_hash, created_at)
VALUES (${q(username)}, ${q(displayName)}, 'admin', ${q(hashPassword(password))}, ${q(new Date().toISOString())})
ON CONFLICT(username) DO UPDATE SET
  password_hash = excluded.password_hash, role = 'admin', display_name = excluded.display_name;
`

if (printOnly) {
  console.log('\n-- Tempel SQL ini di Cloudflare Dashboard > D1 > gtm-silo-db > Console, lalu Execute:\n')
  console.log(sql)
  process.exit(0)
}

writeFileSync(TMP_SQL, sql)
try {
  console.log(`\nMenulis akun "${username}" ke D1 (${target === '--local' ? 'lokal' : 'Cloudflare asli'})...`)
  const res = spawnSync('npx', ['wrangler', 'd1', 'execute', DB_NAME, target, `--file=${TMP_SQL}`], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (res.status !== 0) {
    fail('wrangler gagal. Pastikan migrasi sudah dijalankan (npm run db:migrate:local / db:migrate:remote) dan Anda sudah `npx wrangler login` untuk --remote.')
  }
} finally {
  rmSync(TMP_SQL, { force: true })
}
console.log(`\nSelesai. Login di /masuk dengan username "${username}".`)
