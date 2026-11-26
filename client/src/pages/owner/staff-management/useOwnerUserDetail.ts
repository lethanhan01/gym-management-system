import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { staffService } from '@/services/staff.service'
import type { CreateStaffDto, StaffProfile, StaffSchedule } from '@/types/staff'

export function useOwnerUserDetail() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = !id || id === 'new'

  const [staff, setStaff] = useState<StaffProfile | null>(null)
  const [schedules, setSchedules] = useState<StaffSchedule[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState<CreateStaffDto>({
    email: '',
    fullName: '',
    phone: '',
    position: 'staff',
  })
  const [saving, setSaving] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const [deleting, setDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const loadStaff = useCallback(() => {
    if (isNew) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    staffService
      .get({ staffId: id! })
      .then((s) => {
        setStaff(s)
        setForm({
          email: s.email,
          fullName: s.fullName,
          phone: s.phone ?? '',
          position: s.position,
        })
      })
      .catch((err) => setError(getApiError(err, t('staffManagement.detail.loadFailed'))))
      .finally(() => setLoading(false))

    staffService
      .getSchedules({ staffId: id! })
      .then(setSchedules)
      .catch(() => {})
  }, [id, isNew, t])

  useEffect(() => {
    loadStaff()
  }, [loadStaff])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()

    const errors: Record<string, string> = {}
    if (!form.fullName) errors.fullName = t('staffManagement.detail.validation.nameRequired')
    if (!form.email) {
      errors.email = t('staffManagement.detail.validation.emailRequired', {
        defaultValue: 'Email là bắt buộc',
      })
    }

    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      if (isNew) {
        const created = await staffService.create(form)
        toast.success(
          t('staffManagement.detail.createSuccess', { defaultValue: 'Thêm nhân viên thành công' })
        )
        navigate(`/owner/staff/${created.staffId}`, { replace: true })
      } else {
        const updated = await staffService.update(id!, {
          fullName: form.fullName,
          phone: form.phone || null,
          position: form.position,
        })
        setStaff(updated)
        toast.success(
          t('staffManagement.detail.updateSuccess', { defaultValue: 'Cập nhật thông tin thành công' })
        )
      }
    } catch (err) {
      toast.error(getApiError(err, t('staffManagement.detail.saveFailed')), {
        action: {
          label: tCommon('button.retry', { defaultValue: 'Thử lại' }),
          onClick: () => {
            void handleSave(e)
          },
        },
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await staffService.delete(id!)
      toast.success(
        t('staffManagement.detail.terminateSuccess', { defaultValue: 'Xóa nhân viên thành công' })
      )
      navigate('/owner/staff', { replace: true })
    } catch (err) {
      toast.error(getApiError(err, t('staffManagement.detail.terminateFailed')), {
        action: {
          label: tCommon('button.retry', { defaultValue: 'Thử lại' }),
          onClick: () => {
            void handleDelete()
          },
        },
      })
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  return {
    isNew,
    staff,
    schedules,
    loading,
    error,
    form,
    setForm,
    saving,
    formErrors,
    deleting,
    showDeleteConfirm,
    setShowDeleteConfirm,
    loadStaff,
    handleSave,
    handleDelete,
  }
}
