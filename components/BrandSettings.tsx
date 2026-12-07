"use client"

import { useRef, useState, type FormEvent } from 'react'
import { ImageUp, RotateCcw } from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { BrandMark } from '@/components/BrandMark'
import { inputClass } from '@/components/PortalModals'
import { logoUrl } from '@/lib/brand'

const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5'
const MAX_SIDE = 256

/** Perkecil gambar ke maksimal 256 px lalu ubah ke PNG (menjaga transparansi dan ukuran kecil). */
async function toLogoDataUrl(file: File): Promise<string> {
  const bitmapUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Berkas bukan gambar yang valid.'))
      el.src = bitmapUrl
    })
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * scale))
    const h = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d')?.drawImage(img, 0, 0, w, h)
    return canvas.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(bitmapUrl)
  }
}

export function BrandSettings() {
  const { brand, brandAction, showToast } = usePortal()
  const [name, setName] = useState(brand.name)
  const [tagline, setTagline] = useState(brand.tagline)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const saveText = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    await brandAction('PATCH', { name, tagline }, 'Nama gereja disimpan. Judul tab berubah setelah halaman dimuat ulang.')
    setBusy(false)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const logo = await toLogoDataUrl(file)
      await brandAction('POST', { logo }, 'Logo diperbarui. Ikon tab berubah setelah halaman dimuat ulang.')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal membaca gambar.')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="pb-6 border-b border-gray-200">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gtm-purple">Pengaturan Gereja</h1>
          <p className="text-sm sm:text-base text-gtm-muted mt-1">
            Nama dan logo tampil di header, footer, judul tab, dan ikon tab (favicon).
          </p>
        </div>

        <section className="card-surface p-6">
          <h2 className="font-serif text-xl font-bold text-gtm-purple mb-4">Nama</h2>
          <form onSubmit={saveText} className="space-y-4">
            <div>
              <label className={labelClass}>Nama gereja</label>
              <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Baris kecil di atas nama (opsional)</label>
              <input
                maxLength={60}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Contoh: Gereja Toraja Mamasa"
                className={inputClass}
              />
            </div>
            <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-60">
              Simpan Nama
            </button>
          </form>
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-gtm-purple">Logo &amp; Favicon</h2>
          <div className="flex flex-wrap items-center gap-6">
            <div className="bg-gtm-purple rounded-2xl p-4 inline-flex">
              <BrandMark brand={brand} className="w-16 h-16" />
            </div>
            {brand.logoVersion && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl(brand)} alt="Ikon tab" className="w-8 h-8 rounded border border-gray-200" />
            )}
          </div>
          <p className="text-sm text-gtm-charcoal-soft leading-relaxed">
            Unggah gambar PNG, JPEG, atau WebP. Gambar otomatis diperkecil (maks. 256 px) dan dijadikan
            logo sekaligus ikon tab. Logo persegi dengan latar transparan paling bagus.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="btn-primary inline-flex items-center gap-2 text-sm disabled:opacity-60"
            >
              <ImageUp className="w-4 h-4" /> Unggah logo
            </button>
            {brand.logoVersion && (
              <button
                type="button"
                disabled={busy}
                onClick={() => brandAction('DELETE', {}, 'Logo dikembalikan ke ikon bawaan.')}
                className="btn-secondary inline-flex items-center gap-2 text-sm disabled:opacity-60"
              >
                <RotateCcw className="w-4 h-4" /> Kembali ke ikon bawaan
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
