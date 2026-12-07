"use client"

import { logoUrl, type Brand } from '@/lib/brand'

/** Logo gereja: gambar unggahan bila ada, kalau tidak ikon salib bawaan. */
export function BrandMark({ brand, className }: { brand: Brand; className: string }) {
  if (brand.logoVersion) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl(brand)}
        alt={`Logo ${brand.name}`}
        className={`${className} rounded-xl object-contain bg-white/10 border border-white/20 shrink-0`}
      />
    )
  }
  return (
    <div
      className={`${className} bg-gtm-purple-soft border border-white/20 rounded-xl flex items-center justify-center text-white shrink-0`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        className="w-5 h-5"
        aria-hidden="true"
      >
        <path d="M12 3v18M7 9h10" />
      </svg>
    </div>
  )
}
