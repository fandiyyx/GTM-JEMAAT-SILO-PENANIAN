"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Plus, LogIn, LogOut } from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { ROLE_LABELS } from '@/lib/permissions'

interface HeaderProps {
  className?: string
}

const publicLinks = [
  { href: '/', label: 'Beranda' },
  { href: '/warta-ibadah', label: 'Warta & Ibadah' },
]

const staffLinks = [
  { href: '/iuran-wa', label: 'Iuran & WA' },
  { href: '/admin/buku-kas', label: 'Buku Kas' },
  { href: '/admin', label: 'Admin' },
]

export function Header({ className }: HeaderProps = {}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()
  const { openModal, user, can, logout } = usePortal()
  const navLinks = user
    ? [...publicLinks, ...staffLinks, ...(can('users:manage') ? [{ href: '/admin/pengguna', label: 'Pengurus' }] : [])]
    : publicLinks

  return (
    <header
      className={`sticky top-0 z-40 bg-gtm-purple text-white border-b border-white/10 ${className ?? ''}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 py-3.5">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-gtm-purple-soft rounded-xl flex items-center justify-center text-white border border-white/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path d="M12 3v18M7 9h10" />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="block text-[11px] font-semibold tracking-wider text-white/75 uppercase">
                Gereja Toraja Mamasa
              </span>
              <span className="block font-serif text-base sm:text-lg font-bold text-white whitespace-nowrap">
                GTM Jemaat Silo Penanian
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigasi utama">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gtm-purple-soft text-white font-semibold border border-white/25'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          {/* Quick Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {can('families:write') && (
              <button
                type="button"
                onClick={() => openModal('add-kk')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Warga / KK</span>
              </button>
            )}
            {can('warta:write') && (
              <button
                type="button"
                onClick={() => openModal('add-warta')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gtm-red hover:bg-gtm-red-hover text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Warta Baru</span>
              </button>
            )}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-white/20">
                <span className="text-xs leading-tight text-white/85 text-right">
                  <span className="block font-semibold text-white">{user.displayName}</span>
                  {ROLE_LABELS[user.role]}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  title="Keluar"
                  aria-label="Keluar"
                  className="p-2 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/masuk"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Pengurus</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-white/15 pb-5 pt-3 space-y-3">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-gtm-purple-soft text-white font-semibold border border-white/20'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>
            <div className="pt-3 border-t border-white/15 grid grid-cols-2 gap-2.5">
              {can('families:write') && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false)
                    openModal('add-kk')
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  <span>Warga / KK</span>
                </button>
              )}
              {can('warta:write') && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false)
                    openModal('add-warta')
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gtm-red hover:bg-gtm-red-hover text-white text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>Warta Baru</span>
                </button>
              )}
              {user ? (
                <button
                  type="button"
                  onClick={logout}
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar ({user.displayName} • {ROLE_LABELS[user.role]})</span>
                </button>
              ) : (
                <Link
                  href="/masuk"
                  onClick={() => setIsMenuOpen(false)}
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-medium"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk Pengurus</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
