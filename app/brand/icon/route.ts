import { getLogo } from '@/lib/server/db'

export const runtime = 'edge'

const DEFAULT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#4B3663"/><path d="M32 12v40M20 26h24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></svg>`

/** Logo/favicon gereja. Publik; versi ada di query (?v=) sehingga aman di-cache lama. */
export async function GET(req: Request) {
  const versioned = new URL(req.url).searchParams.has('v')
  const cache = versioned ? 'public, max-age=31536000, immutable' : 'public, max-age=300'
  const headers = {
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  }
  try {
    const logo = await getLogo()
    if (logo) {
      return new Response(logo.bytes as unknown as BodyInit, { headers: { ...headers, 'Content-Type': logo.mime } })
    }
  } catch (err) {
    console.error(err)
  }
  return new Response(DEFAULT_ICON, { headers: { ...headers, 'Content-Type': 'image/svg+xml' } })
}
