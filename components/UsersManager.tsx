"use client"

import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, Trash2, UserPlus } from 'lucide-react'
import { apiRequest } from '@/lib/client-api'
import { ROLES, ROLE_LABELS, type Role } from '@/lib/permissions'

interface UserRow {
  username: string
  displayName: string
  role: Role
  createdAt: string
}

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-gtm-charcoal text-sm focus:outline-none focus:border-gtm-purple focus:ring-2 focus:ring-gtm-purple/15'

export function UsersManager({ currentUsername }: { currentUsername: string }) {
  const [users, setUsers] = useState<UserRow[]>([])
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('bendahara')

  useEffect(() => {
    apiRequest<{ users: UserRow[] }>('/api/admin/users')
      .then((r) => setUsers(r.users))
      .catch((e: Error) => setMessage({ type: 'error', text: e.message }))
  }, [])

  const run = async (
    method: 'POST' | 'PATCH' | 'DELETE',
    body: unknown,
    okText: string
  ): Promise<boolean> => {
    try {
      const res = await apiRequest<{ users: UserRow[] }>('/api/admin/users', method, body)
      setUsers(res.users)
      setMessage({ type: 'ok', text: okText })
      return true
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Gagal.' })
      return false
    }
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const ok = await run('POST', { username, displayName, password, role }, `Akun ${username} dibuat.`)
    if (ok) {
      setUsername('')
      setDisplayName('')
      setPassword('')
    }
  }

  const handleReset = async (u: UserRow) => {
    const next = window.prompt(`Kata sandi baru untuk ${u.username} (minimal 10 karakter):`)
    if (next) await run('PATCH', { username: u.username, password: next }, `Kata sandi ${u.username} diganti.`)
  }

  const handleDelete = async (u: UserRow) => {
    if (window.confirm(`Hapus akun ${u.username}? Tindakan ini tidak dapat dibatalkan.`)) {
      await run('DELETE', { username: u.username }, `Akun ${u.username} dihapus.`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="pb-6 border-b border-gray-200">
          <h1 className="font-serif text-3xl font-bold text-gtm-purple">Kelola Pengurus</h1>
          <p className="text-sm text-gtm-muted mt-1">
            Admin: semua fitur • Bendahara: iuran • Majelis: warta &amp; data KK
          </p>
        </div>

        {message && (
          <p
            role="status"
            className={`rounded-xl px-4 py-3 text-sm border ${
              message.type === 'ok'
                ? 'bg-gtm-green/10 border-gtm-green/25 text-gtm-green'
                : 'bg-gtm-red/10 border-gtm-red/25 text-gtm-red'
            }`}
          >
            {message.text}
          </p>
        )}

        <section className="card-surface p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-gtm-purple mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" /> Tambah Akun
          </h2>
          <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Username (huruf kecil)" required value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" />
            <input className={inputClass} placeholder="Nama tampilan" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <input className={inputClass} type="password" placeholder="Kata sandi (min. 10 karakter)" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
            <div className="sm:col-span-2 flex justify-end">
              <button type="submit" className="btn-primary text-sm">Buat Akun</button>
            </div>
          </form>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-gtm-purple mb-4">Daftar Akun</h2>
          <div className="space-y-2.5">
            {users.map((u) => (
              <div key={u.username} className="rounded-xl bg-gtm-surface border border-gray-200 px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gtm-charcoal">
                    {u.displayName} <span className="font-normal text-gtm-muted">@{u.username}</span>
                  </p>
                  <p className="text-xs text-gtm-muted mt-0.5">{ROLE_LABELS[u.role]}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => handleReset(u)} title="Ganti kata sandi" aria-label={`Ganti kata sandi ${u.username}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-purple hover:bg-gtm-purple/10">
                    <KeyRound className="w-4 h-4" />
                  </button>
                  {u.username !== currentUsername && (
                    <button type="button" onClick={() => handleDelete(u)} title="Hapus akun" aria-label={`Hapus akun ${u.username}`} className="p-2 rounded-lg text-gtm-muted hover:text-gtm-red hover:bg-gtm-red/10">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
