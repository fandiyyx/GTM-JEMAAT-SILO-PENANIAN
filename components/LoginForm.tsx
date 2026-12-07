"use client"

import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { apiRequest } from '@/lib/client-api'

export function LoginForm({ next }: { next: string }) {
  const { brand } = usePortal()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await apiRequest('/api/auth/login', 'POST', { username, password })
      // Muat ulang penuh agar data pengurus ikut dimuat dari server.
      window.location.assign(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.')
      setLoading(false)
    }
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-gtm-charcoal text-sm focus:outline-none focus:border-gtm-purple focus:ring-2 focus:ring-gtm-purple/15'
  const labelClass =
    'block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5'

  return (
    <div className="min-h-[70vh] bg-background flex items-center justify-center px-4 py-12">
      <form onSubmit={handleSubmit} className="card-surface w-full max-w-sm p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gtm-purple text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-gtm-purple">Masuk Pengurus</h1>
          <p className="mt-1 text-sm text-gtm-muted">
            Khusus admin, bendahara, dan majelis {brand.name}.
          </p>
        </div>

        <div>
          <label htmlFor="username" className={labelClass}>
            Username
          </label>
          <input
            id="username"
            type="text"
            required
            autoComplete="username"
            autoCapitalize="none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Kata Sandi
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-gtm-red/10 border border-gtm-red/25 px-3.5 py-2.5 text-sm text-gtm-red">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
          {loading ? 'Memeriksa...' : 'Masuk'}
        </button>
      </form>
    </div>
  )
}
