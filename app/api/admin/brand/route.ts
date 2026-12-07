import { removeLogo, setBrandText, setLogo, snapshot } from '@/lib/server/db'
import { readBody, route } from '@/lib/server/http'

export const runtime = 'edge'

const opts = { permission: 'settings:manage' } as const

/** Ubah nama gereja dan baris atas. */
export const PATCH = route(opts, async ({ req }) => snapshot(await setBrandText(await readBody(req))))
/** Unggah logo/favicon baru (data URL base64). */
export const POST = route(opts, async ({ req }) => snapshot(await setLogo(await readBody(req))))
/** Kembali ke ikon bawaan. */
export const DELETE = route(opts, async () => snapshot(await removeLogo()))
