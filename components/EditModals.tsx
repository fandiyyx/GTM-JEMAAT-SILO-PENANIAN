"use client"

import { useState, type FormEvent, type ReactNode } from 'react'
import { AlertTriangle, CalendarDays, FilePenLine, Users } from 'lucide-react'
import { usePortal } from '@/components/PortalProvider'
import { ModalShell, inputClass } from '@/components/PortalModals'
import type { AgendaItem, FamilyRecord, WartaCategory, WartaItem } from '@/lib/church-data'

const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-gtm-charcoal-soft mb-1.5'

function Actions({ busy, submitLabel, onCancel }: { busy: boolean; submitLabel: string; onCancel: () => void }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <button type="button" onClick={onCancel} className="btn-secondary text-sm">
        Batal
      </button>
      <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-60">
        {busy ? 'Menyimpan...' : submitLabel}
      </button>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  )
}

function FamilyForm({ item }: { item: FamilyRecord }) {
  const { saveEdit, cancelEdit } = usePortal()
  const [name, setName] = useState(item.familyName)
  const [members, setMembers] = useState(String(item.memberCount))
  const [region, setRegion] = useState(item.region)
  const [wa, setWa] = useState(item.whatsapp)
  const [dues, setDues] = useState(String(item.monthlyDues))
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    await saveEdit({
      familyHead: name,
      memberCount: Number(members),
      region,
      whatsapp: wa,
      monthlyDues: Number(dues),
    })
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Nama Kepala Keluarga">
        <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Jumlah Jiwa">
          <input type="number" min={1} max={50} value={members} onChange={(e) => setMembers(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Wilayah Rukun">
          <input required value={region} onChange={(e) => setRegion(e.target.value)} className={inputClass} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="No. WhatsApp">
          <input type="tel" value={wa} onChange={(e) => setWa(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Iuran Bulanan (Rp)">
          <input type="number" min={1} step={5000} value={dues} onChange={(e) => setDues(e.target.value)} className={inputClass} />
        </Field>
      </div>
      <Actions busy={busy} submitLabel="Simpan Perubahan" onCancel={cancelEdit} />
    </form>
  )
}

function WartaForm({ item }: { item: WartaItem }) {
  const { saveEdit, cancelEdit } = usePortal()
  const [title, setTitle] = useState(item.title)
  const [category, setCategory] = useState<WartaCategory>(item.category)
  const [date, setDate] = useState(item.dateLabel)
  const [location, setLocation] = useState(item.location)
  const [summary, setSummary] = useState(item.summary)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    await saveEdit({ title, category, dateLabel: date, location, summary })
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Judul Warta">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Kategori">
          <select value={category} onChange={(e) => setCategory(e.target.value as WartaCategory)} className={inputClass}>
            <option value="Liturgi">Liturgi</option>
            <option value="Diakonia">Diakonia</option>
            <option value="Pembangunan">Pembangunan</option>
            <option value="Kategorial">Kategorial</option>
          </select>
        </Field>
        <Field label="Waktu Pelaksanaan">
          <input value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
        </Field>
      </div>
      <Field label="Lokasi">
        <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Isi Warta">
        <textarea rows={4} required value={summary} onChange={(e) => setSummary(e.target.value)} className={inputClass} />
      </Field>
      <Actions busy={busy} submitLabel="Simpan Perubahan" onCancel={cancelEdit} />
    </form>
  )
}

function AgendaForm({ item }: { item: AgendaItem | null }) {
  const { saveEdit, cancelEdit } = usePortal()
  const [dayShort, setDayShort] = useState(item?.dayShort ?? '')
  const [dateNum, setDateNum] = useState(item?.dateNum ?? '')
  const [title, setTitle] = useState(item?.title ?? '')
  const [time, setTime] = useState(item?.time ?? '')
  const [location, setLocation] = useState(item?.location ?? 'Gedung Gereja Silo Penanian')
  const [leader, setLeader] = useState(item?.leader ?? '')
  const [notes, setNotes] = useState(item?.notes ?? '')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    await saveEdit({ dayShort, dateNum, title, time, location, leader, notes })
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Judul Agenda">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Hari (3 huruf)">
          <input required maxLength={10} value={dayShort} onChange={(e) => setDayShort(e.target.value)} placeholder="MIN" className={inputClass} />
        </Field>
        <Field label="Tanggal">
          <input required maxLength={6} value={dateNum} onChange={(e) => setDateNum(e.target.value)} placeholder="13" className={inputClass} />
        </Field>
        <Field label="Waktu">
          <input required value={time} onChange={(e) => setTime(e.target.value)} placeholder="08.30 WITA" className={inputClass} />
        </Field>
      </div>
      <Field label="Lokasi">
        <input required value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Pelayan / Penanggung Jawab">
        <input value={leader} onChange={(e) => setLeader(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Catatan">
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
      </Field>
      <Actions busy={busy} submitLabel={item ? 'Simpan Perubahan' : 'Tambah Agenda'} onCancel={cancelEdit} />
    </form>
  )
}

export function EditModals() {
  const { editing, deleting, cancelEdit, cancelDelete, confirmDelete } = usePortal()
  const [busy, setBusy] = useState(false)

  return (
    <>
      {editing?.kind === 'family' && (
        <ModalShell title="Ubah Data KK" subtitle={editing.item.kkCode} icon={<Users className="w-5 h-5" />} onClose={cancelEdit}>
          <FamilyForm key={editing.item.id} item={editing.item} />
        </ModalShell>
      )}
      {editing?.kind === 'warta' && (
        <ModalShell title="Ubah Warta" icon={<FilePenLine className="w-5 h-5" />} onClose={cancelEdit}>
          <WartaForm key={editing.item.id} item={editing.item} />
        </ModalShell>
      )}
      {editing?.kind === 'agenda' && (
        <ModalShell
          title={editing.item ? 'Ubah Agenda' : 'Tambah Agenda'}
          icon={<CalendarDays className="w-5 h-5" />}
          onClose={cancelEdit}
        >
          <AgendaForm key={editing.item?.id ?? 'new'} item={editing.item} />
        </ModalShell>
      )}

      {deleting && (
        <ModalShell title="Hapus data?" icon={<AlertTriangle className="w-5 h-5" />} onClose={cancelDelete}>
          <p className="text-sm text-gtm-charcoal leading-relaxed">
            Anda akan menghapus <strong>{deleting.label}</strong>. Tindakan ini tidak bisa dibatalkan.
          </p>
          {deleting.kind === 'family' && (
            <p className="mt-2 text-sm text-gtm-red leading-relaxed">
              Seluruh catatan iuran keluarga ini ikut terhapus, sehingga total terkumpul dan saldo kas bisa berubah.
            </p>
          )}
          <div className="flex justify-end gap-2 pt-5">
            <button type="button" onClick={cancelDelete} className="btn-secondary text-sm">
              Batal
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                await confirmDelete()
                setBusy(false)
              }}
              className="px-4 py-2.5 rounded-xl bg-gtm-red text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
            >
              {busy ? 'Menghapus...' : 'Ya, hapus'}
            </button>
          </div>
        </ModalShell>
      )}
    </>
  )
}
