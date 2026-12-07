/** Identitas gereja (nama, baris atas, logo). Aman dipakai di client maupun server. */
export interface Brand {
  /** Nama gereja yang tampil di header, footer, dan judul tab. */
  name: string
  /** Baris kecil di atas nama (mis. nama sinode/denominasi). Boleh kosong. */
  tagline: string
  /** Waktu unggah logo (dipakai sebagai penanda versi); null = memakai ikon bawaan. */
  logoVersion: number | null
}

export const DEFAULT_BRAND: Brand = {
  name: 'GTM Jemaat Silo Penanian',
  tagline: 'Gereja Toraja Mamasa',
  logoVersion: null,
}

export const LOGO_MAX_BYTES = 200 * 1024
export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const

export function logoUrl(brand: Brand): string {
  return `/brand/icon?v=${brand.logoVersion ?? 0}`
}
