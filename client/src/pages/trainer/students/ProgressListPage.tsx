import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/components/ui/data-display'
import { Page, PageEmptyState, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'

import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/utils/date'
import { memberService } from '@/services/member.service'
import type { MemberProgress, TrainerStudentDetail } from '@/types/member'
import { useAuthStore } from '@/stores/authStore'

export default function ProgressListPage() {
  const { t } = useTranslation('trainer')
  const { id = '' } = useParams()
  const user = useAuthStore(state => state.user)
  const [student, setStudent] = useState<TrainerStudentDetail | null>(null)
  const [progress, setProgress] = useState<MemberProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<MemberProgress | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [studentData, progressData] = await Promise.all([
        memberService.getById({ memberId: id }),
        memberService.getProgress({ memberId: id, limit: 100 }),
      ])
      setStudent(studentData)
      setProgress(progressData)
    } catch (err) {
      setError(getApiError(err, t('students.progressList.error.loadFailed')))
    } finally {
      setLoading(false)
    }
  }, [id, t])

  useEffect(() => {
    void load()
  }, [load])

  async function deleteProgress() {
    if (!deleting) return
    setSubmitting(true)
    setError(null)
    try {
      await memberService.deleteProgress(deleting.progressId)
      setProgress((current) => current.filter((item) => item.progressId !== deleting.progressId))
      setDeleting(null)
    } catch (err) {
      setError(getApiError(err, t('students.progressList.error.deleteFailed')))
    } finally {
      setSubmitting(false)
    }
  }

  function canDelete(item: MemberProgress) {
    return !user?.staffId || item.staffId === user.staffId
  }

  let content: ReactNode
  if (loading) {
    content = <PageSkeleton rows={5} />
  } else if (error) {
    content = <PageErrorState message={error} onRetry={load} />
  } else if (progress.length === 0) {
    content = (
      <PageEmptyState
        title={t('students.progressList.noData')}
        action={
          <ButtonLink variant="primary" to={`/trainer/students/${id}/progress`}>
            {t('students.progressList.addFirst')}
          </ButtonLink>
        }
      />
    )
  } else {
    content = (
      <>
        <TableContainer className="hidden overflow-hidden rounded-2xl border border-line-accent-subtle md:block" bordered={false}>
          <Table className="w-full text-left text-sm">
            <TableHeader className="bg-surface-elevated text-xs uppercase tracking-wider text-fg-dim">
              <TableRow>
                <TableHead className="px-5 py-4">{t('students.progressList.colDate')}</TableHead>
                <TableHead className="px-5 py-4">{t('students.progressList.colWeight')}</TableHead>
                <TableHead className="px-5 py-4">{t('students.progressList.colBmi')}</TableHead>
                <TableHead className="px-5 py-4">{t('students.progressList.colGoal')}</TableHead>
                <TableHead className="px-5 py-4">{t('students.progressList.colNotes')}</TableHead>
                <TableHead className="px-5 py-4 text-right">{t('students.progressList.colAction')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {progress.map((item) => (
                <TableRow
                  key={item.progressId}
                  className="border-t border-line-subtle bg-surface-card"
                >
                  <TableCell className="px-5 py-4 text-fg-primary">{formatDate(item.recordedAt)}</TableCell>
                  <TableCell className="px-5 py-4 text-fg-secondary">
                    {item.weight ? `${Number(item.weight).toFixed(1)} kg` : '--'}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-fg-secondary">
                    {item.bmi ? Number(item.bmi).toFixed(2) : '--'}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-fg-secondary">
                    {item.goal ?? '--'}
                  </TableCell>
                  <TableCell className="max-w-xs px-5 py-4 text-fg-dim">
                    {item.notes ?? '--'}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-right">
                    {canDelete(item) && (
                      <Button
                        variant="text"
                        className="text-status-danger-fg"
                        onClick={() => setDeleting(item)}
                      >
                        {t('students.progressList.delete')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <div className="grid gap-4 md:hidden">
          {progress.map((item) => (
            <article key={item.progressId} className="rounded-2xl border border-border-default bg-surface-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-fg-primary">{formatDate(item.recordedAt)}</div>
                  <div className="mt-1 text-sm text-fg-secondary">
                    {item.weight ? `${Number(item.weight).toFixed(1)} kg` : '--'} · BMI{' '}
                    {item.bmi ? Number(item.bmi).toFixed(2) : '--'}
                  </div>
                </div>
                {canDelete(item) && (
                  <Button
                    variant="icon"
                    onClick={() => setDeleting(item)}
                    aria-label={t('students.progressList.deleteModal.ariaDelete')}
                  >
                    <Trash2 size={15} />
                  </Button>
                )}
              </div>
              <div className="mt-4 text-sm text-fg-primary">
                {item.goal ?? t('students.progressList.noGoal')}
              </div>
              <p className="mt-2 text-sm text-fg-dim">
                {item.notes ?? t('students.progressList.noNotes')}
              </p>
            </article>
          ))}
        </div>
      </>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('students.progressList.eyebrow')}
        title={
          student
            ? t('students.progressList.titleWith', { name: student.fullName })
            : t('students.progressList.title')
        }
        actions={
          <>
            <ButtonLink
              variant="ghost"
              to={`/trainer/students/${id}?tab=progress`}
            >
              <ArrowLeft size={15} /> {t('students.progressList.backToDetail')}
            </ButtonLink>
            <ButtonLink variant="primary" to={`/trainer/students/${id}/progress`}>
              <Plus size={16} /> {t('students.progressList.addNew')}
            </ButtonLink>
          </>
        }
      />
      {content}
      <Modal
        open={Boolean(deleting)}
        title={t('students.progressList.deleteModal.title')}
        onClose={() => setDeleting(null)}
        footer={
          <>
            <Button
              variant="outline"
              mobileFull
              onClick={() => setDeleting(null)}
            >
              {t('students.progressList.deleteModal.cancel')}
            </Button>
            <Button
              variant="danger"
              mobileFull
              disabled={submitting}
              onClick={deleteProgress}
            >
              {submitting
                ? t('students.progressList.deleteModal.submitting')
                : t('students.progressList.deleteModal.submit')}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-fg-secondary">
          {t('students.progressList.deleteModal.confirm', {
            date: formatDate(deleting?.recordedAt),
          })}
        </p>
      </Modal>
    </Page>
  )
}
