import Link from 'next/link'

export const runtime = 'edge'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] bg-background flex items-center justify-center px-4 py-16 text-center">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-gtm-muted">Kesalahan 404</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-gtm-purple">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-gtm-muted">Alamat yang Anda buka tidak tersedia di portal ini.</p>
        <Link href="/" className="btn-primary inline-block mt-6 text-sm">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}
