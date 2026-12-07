"use client"

import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  type AgendaItem,
  type DuesPeriodKey,
  type FamilyRecord,
  type WartaCategory,
  type WartaItem,
} from '@/lib/church-data'
import { apiRequest } from '@/lib/client-api'
import { roleCan, type Permission, type SessionUser } from '@/lib/permissions'
import type { AdminData, PortalSnapshot, PublicData } from '@/lib/portal-types'

export type ActiveModal =
  | null
  | 'add-kk'
  | 'add-warta'
  | 'register-service'
  | 'devotional'
  | 'wa-reminder'

export interface WaReminderTarget {
  mode: 'single' | 'batch'
  period: DuesPeriodKey
  families: FamilyRecord[]
}

interface NewKkPayload {
  familyHead: string
  memberCount: number
  region: string
  whatsapp?: string
  monthlyDues?: number
}

interface NewWartaPayload {
  title: string
  category: WartaCategory
  dateLabel: string
  summary: string
  location: string
}

export type EditTarget =
  | { kind: 'family'; item: FamilyRecord }
  | { kind: 'warta'; item: WartaItem }
  | { kind: 'agenda'; item: AgendaItem | null }

export interface DeleteTarget {
  kind: 'family' | 'warta' | 'agenda'
  id: string
  label: string
}

const ITEM_URL = {
  family: '/api/admin/families',
  warta: '/api/admin/warta',
  agenda: '/api/admin/agenda',
} as const

export interface PortalInitialData {
  user: SessionUser | null
  publicData: PublicData
  /** Hanya terisi bila pengunjung sudah login sebagai pengurus. */
  adminData: AdminData | null
}

interface PortalContextValue {
  user: SessionUser | null
  can: (permission: Permission) => boolean
  publicStats: PublicData['stats']
  duesSummary: PublicData['duesSummary']
  wartaList: PublicData['wartaList']
  agendaList: PublicData['agendaList']
  /** Data khusus pengurus; kosong untuk pengunjung biasa. */
  adminStats: AdminData['stats'] | null
  families: AdminData['families']
  paidByPeriod: AdminData['paidByPeriod']
  activeModal: ActiveModal
  waTarget: WaReminderTarget | null
  toastMessage: string | null
  openModal: (modal: ActiveModal) => void
  openWaReminder: (target: WaReminderTarget) => void
  closeModal: () => void
  showToast: (message: string) => void
  /** Mengembalikan true bila berhasil disimpan di server. */
  addFamilyKk: (payload: NewKkPayload) => Promise<boolean>
  addWarta: (payload: NewWartaPayload) => Promise<boolean>
  toggleDuesStatus: (period: DuesPeriodKey, familyId: string) => Promise<void>
  logout: () => Promise<void>
  editing: EditTarget | null
  deleting: DeleteTarget | null
  startEdit: (target: EditTarget) => void
  cancelEdit: () => void
  askDelete: (target: DeleteTarget) => void
  cancelDelete: () => void
  /** Simpan perubahan (item.id ada) atau tambah baru (agenda tanpa id). */
  saveEdit: (payload: Record<string, unknown>) => Promise<boolean>
  confirmDelete: () => Promise<void>

  /** Buku kas (null bila belum login). */
  brand: PublicData['brand']
  brandAction: (method: 'PATCH' | 'POST' | 'DELETE', body: Record<string, unknown>, okMessage: string) => Promise<boolean>
  cash: AdminData['cash'] | null
  cashAction: (method: 'POST' | 'PATCH' | 'DELETE', body: Record<string, unknown>, okMessage: string) => Promise<boolean>

  
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined)

/** Menyimpan data portal dari server, status login, dan kontrol modal lintas halaman. */
export function PortalProvider({
  children,
  initial,
}: {
  children: ReactNode
  initial: PortalInitialData
}) {
  const [publicData, setPublicData] = useState<PublicData>(initial.publicData)
  const [adminData, setAdminData] = useState<AdminData | null>(initial.adminData)
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [waTarget, setWaTarget] = useState<WaReminderTarget | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [editing, setEditing] = useState<EditTarget | null>(null)
  const [deleting, setDeleting] = useState<DeleteTarget | null>(null)
  const user = initial.user

  const can = (permission: Permission) => (user ? roleCan(user.role, permission) : false)

  const showToast = (message: string) => {
    setToastMessage(message)
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
    }, 3500)
  }

  /** Kirim perubahan ke server lalu pakai data terbaru dari server sebagai sumber kebenaran. */
  const mutate = async (
    url: string,
    body: unknown,
    method: 'POST' | 'PATCH' | 'DELETE' = 'POST'
  ): Promise<boolean> => {
    try {
      const snap = await apiRequest<PortalSnapshot>(url, method, body)
      setPublicData(snap.public)
      setAdminData(snap.admin)
      return true
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.')
      return false
    }
  }

  const addFamilyKk = async (payload: NewKkPayload) => {
    const ok = await mutate('/api/admin/families', payload)
    if (ok) {
      setActiveModal(null)
      showToast(`Keluarga ${payload.familyHead} berhasil ditambahkan ke data jemaat.`)
    }
    return ok
  }

  const addWarta = async (payload: NewWartaPayload) => {
    const ok = await mutate('/api/admin/warta', payload)
    if (ok) {
      setActiveModal(null)
      showToast(`Warta "${payload.title}" berhasil diterbitkan.`)
    }
    return ok
  }

  const toggleDuesStatus = async (period: DuesPeriodKey, familyId: string) => {
    const family = adminData?.families.find((f) => f.id === familyId)
    const wasPaid = Boolean(adminData?.paidByPeriod[period]?.[familyId])
    const ok = await mutate('/api/admin/dues', { period, familyId })
    if (ok && family) {
      showToast(
        wasPaid
          ? `Status iuran ${family.familyName} (${period}) diubah ke Belum Membayar.`
          : `Iuran ${family.familyName} (${period}) ditandai Lunas.`
      )
    }
  }

  const saveEdit = async (payload: Record<string, unknown>) => {
    if (!editing) return false
    const isNew = editing.kind === 'agenda' && editing.item === null
    const id = editing.item?.id
    const ok = await mutate(
      ITEM_URL[editing.kind],
      isNew ? payload : { ...payload, id },
      isNew ? 'POST' : 'PATCH'
    )
    if (ok) {
      setEditing(null)
      showToast(isNew ? 'Agenda baru ditambahkan.' : 'Perubahan berhasil disimpan.')
    }
    return ok
  }

  const confirmDelete = async () => {
    if (!deleting) return
    const ok = await mutate(ITEM_URL[deleting.kind], { id: deleting.id }, 'DELETE')
    if (ok) {
      showToast(`"${deleting.label}" telah dihapus.`)
      setDeleting(null)
    }
  }


  
  const cashAction = async (
    method: 'POST' | 'PATCH' | 'DELETE',
    body: Record<string, unknown>,
    okMessage: string
  ) => {
    const ok = await mutate('/api/admin/cash', body, method)
    if (ok) showToast(okMessage)
    return ok
  }


  
  const brandAction = async (
    method: 'PATCH' | 'POST' | 'DELETE',
    body: Record<string, unknown>,
    okMessage: string
  ) => {
    const ok = await mutate('/api/admin/brand', body, method)
    if (ok) showToast(okMessage)
    return ok
  }


  
  

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', 'POST', {})
    } finally {
      window.location.assign('/')
    }
  }

  const openWaReminder = (target: WaReminderTarget) => {
    setWaTarget(target)
    setActiveModal('wa-reminder')
  }

  return (
    <PortalContext.Provider
      value={{
        user,
        can,
        publicStats: publicData.stats,
        duesSummary: publicData.duesSummary,
        wartaList: publicData.wartaList,
        agendaList: publicData.agendaList,
        adminStats: adminData?.stats ?? null,
        families: adminData?.families ?? [],
        paidByPeriod: adminData?.paidByPeriod ?? ({} as AdminData['paidByPeriod']),
        activeModal,
        waTarget,
        toastMessage,
        openModal: (modal) => setActiveModal(modal),
        openWaReminder,
        closeModal: () => setActiveModal(null),
        showToast,
        addFamilyKk,
        addWarta,
        toggleDuesStatus,
        logout,
        editing,
        deleting,
        startEdit: setEditing,
        cancelEdit: () => setEditing(null),
        askDelete: setDeleting,
        cancelDelete: () => setDeleting(null),
        saveEdit,
        confirmDelete,

          
        brand: publicData.brand,
        brandAction,

          
          

        cash: adminData?.cash ?? null,
        cashAction,

          
      }}
    >
      {children}
    </PortalContext.Provider>
  )
}

export function usePortal() {
  const ctx = useContext(PortalContext)
  if (!ctx) {
    throw new Error('usePortal must be used inside PortalProvider')
  }
  return ctx
}
