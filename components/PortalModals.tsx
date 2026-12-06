"use client"

import { useState, type FormEvent, type ReactNode } from 'react'
import {
  X,
  BookOpen,
  Users,
  FilePlus2,
  HeartHandshake,
  CheckCircle2,
  MessageCircle,
  Copy,
  ExternalLink,
} from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { COMMISSION_OPTIONS, DAILY_DEVOTIONAL, type WartaCategory } from '@/lib/church-data'

export function ModalShell({
  title,
  subtitle,
  icon,
  onClose,
  children,
}: {
  title: string
  subtitle?: string
  icon: ReactNode
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-gtm-surface border border-gray-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 bg-gtm-purple text-white px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gtm-purple-soft border border-white/20 text-white flex items-center justify-center shrink-0">
              {icon}
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold leading-snug">{title}</h3>
              {subtitle && <p className="text-xs text-white/80 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 max-h-[75vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-gtm-charcoal placeholder-gtm-muted text-sm focus:outline-none focus:border-gtm-purple focus:ring-2 focus:ring-gtm-purple/15 transition-all'

export function PortalModals() {
  const { activeModal, waTarget, closeModal, addFamilyKk, addWarta, showToast, toastMessage } =
    usePortal()

  const [familyHead, setFamilyHead] = useState('')
  const [memberCount, setMemberCount] = useState('3')
  const [region, setRegion] = useState('Wilayah I')
  const [whatsapp, setWhatsapp] = useState('')
  const [monthlyDues, setMonthlyDues] = useState('50000')

  const [wartaTitle, setWartaTitle] = useState('')
  const [wartaCategory, setWartaCategory] = useState<WartaCategory>('Liturgi')
  const [wartaDate, setWartaDate] = useState('Minggu, 13 Des 2026 • 08.30 WITA')
  const [wartaLocation, setWartaLocation] = useState('Gedung Gereja Silo Penanian')
  const [wartaSummary, setWartaSummary] = useState('')

  const [volunteerName, setVolunteerName] = useState('')
  const [volunteerPhone, setVolunteerPhone] = useState('')
  const [volunteerCommission, setVolunteerCommission] = useState(COMMISSION_OPTIONS[0])

  const handleAddKk = async (e: FormEvent) => {
    e.preventDefault()
    if (!familyHead.trim()) return
    const ok = await addFamilyKk({
      familyHead: familyHead.trim(),
      memberCount: Number(memberCount) || 1,
      region,
      whatsapp,
      monthlyDues: Number(monthlyDues) || 50000,
    })
    if (!ok) return
    setFamilyHead('')
    setMemberCount('3')
    setWhatsapp('')
    setMonthlyDues('50000')
  }

  const handleAddWarta = async (e: FormEvent) => {
    e.preventDefault()
    if (!wartaTitle.trim() || !wartaSummary.trim()) return
    const ok = await addWarta({
      title: wartaTitle.trim(),
      category: wartaCategory,
      dateLabel: wartaDate.trim() || 'Pekan Ini',
      summary: wartaSummary.trim(),
      location: wartaLocation.trim(),
    })
    if (!ok) return
    setWartaTitle('')
    setWartaSummary('')
  }

  const handleRegisterService = (e: FormEvent) => {
    e.preventDefault()
    if (!volunteerName.trim()) return
    closeModal()
    showToast(
      `Terima kasih ${volunteerName.trim()}, pendaftaran di ${volunteerCommission} telah dicatat.`
    )
    setVolunteerName('')
    setVolunteerPhone('')
  }

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl bg-gtm-purple text-white px-4 py-3 shadow-xl border border-white/20 max-w-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          <p className="text-sm leading-snug">{toastMessage}</p>
        </div>
      )}

      {activeModal === 'add-kk' && (
        <ModalShell
          title="Tambah Warga / KK Baru"
          subtitle="Daftarkan Kepala Keluarga baru ke direktori jemaat"
          icon={<Users className="w-5 h-5" />}
          onClose={closeModal}
        >
          <form onSubmit={handleAddKk} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                Nama Kepala Keluarga
              </label>
              <input
                type="text"
                required
                value={familyHead}
                onChange={(e) => setFamilyHead(e.target.value)}
                placeholder="Contoh: Kel. Bpk. Daniel Tandi"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                  Jumlah Jiwa
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={memberCount}
                  onChange={(e) => setMemberCount(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                  Wilayah Rukun
                </label>
                <select value={region} onChange={(e) => setRegion(e.target.value)} className={inputClass}>
                  <option>Wilayah I</option>
                  <option>Wilayah II</option>
                  <option>Wilayah III</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                  No. WhatsApp
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                  Iuran Bulanan (Rp)
                </label>
                <input
                  type="number"
                  min={10000}
                  step={5000}
                  value={monthlyDues}
                  onChange={(e) => setMonthlyDues(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary text-sm">
                Batal
              </button>
              <button type="submit" className="btn-primary text-sm">
                Simpan KK Baru
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {activeModal === 'add-warta' && (
        <ModalShell
          title="Buat Warta Jemaat Baru"
          subtitle="Tambahkan pengumuman ibadah atau kegiatan ke beranda"
          icon={<FilePlus2 className="w-5 h-5" />}
          onClose={closeModal}
        >
          <form onSubmit={handleAddWarta} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                Judul Warta
              </label>
              <input
                type="text"
                required
                value={wartaTitle}
                onChange={(e) => setWartaTitle(e.target.value)}
                placeholder="Contoh: Persiapan Ibadah Malam Natal"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                  Kategori
                </label>
                <select
                  value={wartaCategory}
                  onChange={(e) => setWartaCategory(e.target.value as WartaCategory)}
                  className={inputClass}
                >
                  <option value="Liturgi">Liturgi</option>
                  <option value="Diakonia">Diakonia</option>
                  <option value="Pembangunan">Pembangunan</option>
                  <option value="Kategorial">Kategorial</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                  Waktu Pelaksanaan
                </label>
                <input
                  type="text"
                  value={wartaDate}
                  onChange={(e) => setWartaDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                Lokasi
              </label>
              <input
                type="text"
                value={wartaLocation}
                onChange={(e) => setWartaLocation(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                Isi Ringkasan Warta
              </label>
              <textarea
                rows={3}
                required
                value={wartaSummary}
                onChange={(e) => setWartaSummary(e.target.value)}
                placeholder="Tuliskan informasi singkat untuk jemaat..."
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary text-sm">
                Batal
              </button>
              <button type="submit" className="btn-primary text-sm">
                Terbitkan Warta
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {activeModal === 'register-service' && (
        <ModalShell
          title="Daftar Pelayanan Jemaat"
          subtitle="Bergabung melayani bersama komisi & tim pelayanan gereja"
          icon={<HeartHandshake className="w-5 h-5" />}
          onClose={closeModal}
        >
          <form onSubmit={handleRegisterService} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={volunteerName}
                onChange={(e) => setVolunteerName(e.target.value)}
                placeholder="Masukkan nama lengkap Anda"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                No. WhatsApp
              </label>
              <input
                type="tel"
                value={volunteerPhone}
                onChange={(e) => setVolunteerPhone(e.target.value)}
                placeholder="08xx-xxxx-xxxx"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5">
                Komisi / Bidang Pelayanan
              </label>
              <select
                value={volunteerCommission}
                onChange={(e) => setVolunteerCommission(e.target.value)}
                className={inputClass}
              >
                {COMMISSION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary text-sm">
                Tutup
              </button>
              <button type="submit" className="btn-primary text-sm">
                Kirim Pendaftaran
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {activeModal === 'devotional' && (
        <ModalShell
          title="Firman & Renungan Hari Ini"
          subtitle={DAILY_DEVOTIONAL.dateLabel}
          icon={<BookOpen className="w-5 h-5" />}
          onClose={closeModal}
        >
          <div className="space-y-4">
            <blockquote className="rounded-xl bg-gtm-purple text-white p-5">
              <p className="font-serif italic text-lg leading-relaxed">{DAILY_DEVOTIONAL.verseText}</p>
              <footer className="mt-2.5 inline-flex items-center px-2.5 py-0.5 rounded-md bg-gtm-red text-[11px] font-bold tracking-widest text-white">
                {DAILY_DEVOTIONAL.verseRef}
              </footer>
            </blockquote>
            <div className="space-y-3 text-sm text-gtm-charcoal-soft leading-relaxed">
              {DAILY_DEVOTIONAL.fullReflection.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="rounded-xl bg-gtm-green/10 border border-gtm-green/25 px-4 py-3 text-xs text-gtm-charcoal">
              <span className="font-semibold text-gtm-green">Pokok Doa Hari Ini:</span>{' '}
              {DAILY_DEVOTIONAL.prayerTopic}
            </div>
            <div className="flex justify-end pt-1">
              <button type="button" onClick={closeModal} className="btn-primary text-sm">
                Amin &amp; Tutup
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {activeModal === 'wa-reminder' && waTarget && (
        <ModalShell
          title={
            waTarget.mode === 'batch'
              ? 'Kirim Pengingat WA Massal'
              : 'Pratinjau Pengingat WhatsApp'
          }
          subtitle={`Periode ${waTarget.period} • ${waTarget.families.length} KK penerima`}
          icon={<MessageCircle className="w-5 h-5" />}
          onClose={closeModal}
        >
          {(() => {
            const first = waTarget.families[0]
            const waDigits = first ? first.whatsapp.replace(/\D/g, '').replace(/^0/, '62') : ''
            const previewMessage =
              waTarget.mode === 'single' && first
                ? `Shalom ${first.familyName},\n\nDengan penuh kasih kami mengingatkan iuran bulanan jemaat GTM Silo Penanian untuk periode ${waTarget.period} sebesar Rp ${first.monthlyDues.toLocaleString('id-ID')} (${first.kkCode}).\n\nTerima kasih atas dukungan dan persembahan kasih keluarga. Tuhan Yesus memberkati.`
                : `Shalom keluarga besar GTM Jemaat Silo Penanian,\n\nDengan penuh kasih kami mengingatkan penatalayanan iuran bulanan periode ${waTarget.period} bagi ${waTarget.families.length} KK yang belum tercatat lunas:\n${waTarget.families
                    .map(
                      (f, idx) =>
                        `${idx + 1}. ${f.familyName} (${f.kkCode}) - Rp ${f.monthlyDues.toLocaleString('id-ID')}`
                    )
                    .join('\n')}\n\nTerima kasih atas kesetiaan dalam pelayanan. Tuhan Yesus memberkati.`

            const copyWaMessage = async () => {
              try {
                await navigator.clipboard.writeText(previewMessage)
                showToast('Teks pengingat WhatsApp berhasil disalin ke clipboard.')
              } catch {
                showToast('Tidak dapat menyalin otomatis, silakan salin teks dari kotak pratinjau.')
              }
            }

            return (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-gray-200 p-4 text-xs sm:text-sm text-gtm-charcoal whitespace-pre-line leading-relaxed">
                  {previewMessage}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={copyWaMessage}
                    className="btn-secondary text-sm inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Salin Pesan</span>
                  </button>

                  {waTarget.mode === 'single' && !waDigits ? (
                    <span className="text-xs text-gtm-red">
                      Nomor WA belum diisi — salin pesan lalu kirim manual.
                    </span>
                  ) : waTarget.mode === 'single' && waDigits ? (
                    <a
                      href={`https://wa.me/${waDigits}?text=${encodeURIComponent(previewMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        closeModal()
                        showToast(`Membuka WhatsApp untuk ${first.familyName}.`)
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gtm-green hover:bg-gtm-green-hover text-white text-sm font-semibold transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Buka WhatsApp</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        closeModal()
                        showToast(
                          `Pengingat WA untuk ${waTarget.families.length} KK (${waTarget.period}) siap dikirim.`
                        )
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gtm-green hover:bg-gtm-green-hover text-white text-sm font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Kirim Sekarang ({waTarget.families.length} KK)</span>
                    </button>
                  )}
                </div>
              </div>
            )
          })()}
        </ModalShell>
      )}
    </>
  )
}
