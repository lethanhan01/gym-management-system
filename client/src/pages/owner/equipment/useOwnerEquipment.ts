import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { facilityService } from '@/services/facility.service'
import type { Equipment, GymRoom } from '@/types/facility'

export type EquipmentFormState = {
  name: string
  roomId: string
  importDate: string
  warrantyUntil: string
  status: string
}

const EMPTY_FORM: EquipmentFormState = {
  name: '',
  roomId: '',
  importDate: '',
  warrantyUntil: '',
  status: 'active',
}

function equipmentToForm(eq: Equipment): EquipmentFormState {
  return {
    name: eq.name,
    roomId: eq.roomId ?? '',
    importDate: eq.importDate?.slice(0, 10) ?? '',
    warrantyUntil: eq.warrantyUntil?.slice(0, 10) ?? '',
    status: eq.status,
  }
}

export function useOwnerEquipment() {
  const { t } = useTranslation('owner')
  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') ?? ''
  const page = Number(searchParams.get('page') ?? 1)
  const [search, setSearch] = useState(searchParams.get('search') ?? '')

  const [data, setData] = useState<Equipment[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rooms, setRooms] = useState<GymRoom[]>([])

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [form, setForm] = useState<EquipmentFormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    facilityService
      .listRooms()
      .then(setRooms)
      .catch(() => {})
  }, [])

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    facilityService
      .listEquipment({
        status: statusFilter || undefined,
        search: searchParams.get('search') ?? undefined,
        page,
        pageSize: 15,
      })
      .then((result) => {
        setData(result.data)
        setTotal(result.total)
        setTotalPages(result.totalPages)
      })
      .catch((err) => setError(getApiError(err, t('equipment.loadFailed'))))
      .finally(() => setLoading(false))
  }, [statusFilter, page, searchParams, t])

  useEffect(() => {
    load()
  }, [load])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setModalOpen(true)
  }

  function openEdit(eq: Equipment) {
    setEditing(eq)
    setForm(equipmentToForm(eq))
    setFormError(null)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditing(null)
    setFormError(null)
  }

  function setField<K extends keyof EquipmentFormState>(key: K, value: EquipmentFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    setFormError(null)
    try {
      if (editing) {
        await facilityService.updateEquipment(editing.equipmentId, {
          name: form.name.trim(),
          roomId: form.roomId || undefined,
          importDate: form.importDate || undefined,
          warrantyUntil: form.warrantyUntil || undefined,
          status: form.status,
        })
      } else {
        await facilityService.createEquipment({
          name: form.name.trim(),
          roomId: form.roomId || undefined,
          importDate: form.importDate || undefined,
          warrantyUntil: form.warrantyUntil || undefined,
        })
      }
      closeModal()
      load()
    } catch (err) {
      setFormError(getApiError(err, t('equipment.saveFailed')))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await facilityService.deleteEquipment(deleteTarget.equipmentId)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setFormError(getApiError(err, t('equipment.deleteFailed')))
    } finally {
      setDeleting(false)
    }
  }

  function handleSearchChange(searchVal: string) {
    setSearch(searchVal)
    const next = new URLSearchParams(searchParams)
    if (searchVal) {
      next.set('search', searchVal)
    } else {
      next.delete('search')
    }
    next.set('page', '1')
    setSearchParams(next)
  }

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  return {
    statusFilter,
    page,
    search,
    data,
    total,
    totalPages,
    loading,
    error,
    rooms,
    modalOpen,
    editing,
    form,
    saving,
    formError,
    deleteTarget,
    deleting,
    load,
    openCreate,
    openEdit,
    closeModal,
    setField,
    handleSubmit,
    setDeleteTarget,
    handleDelete,
    handleSearchChange,
    updateParam,
  }
}
