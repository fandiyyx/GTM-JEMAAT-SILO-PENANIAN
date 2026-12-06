import { NextResponse, type NextRequest } from 'next/server'

/**
 * Gerbang pertama: pengunjung tanpa cookie sesi langsung diarahkan ke /masuk.
 * Verifikasi tanda tangan & peran dilakukan di server pada tiap halaman dan API
 * (lib/server/guard.ts, lib/server/http.ts), jadi cookie palsu tetap tidak berguna.
 */
export function middleware(req: NextRequest) {
  if (!req.cookies.get('gtm_session')?.value) {
    const url = req.nextUrl.clone()
    url.pathname = '/masuk'
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/iuran-wa/:path*'],
}
