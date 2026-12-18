import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { Form, FormField, Input, Select, Switch, Textarea } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { NewsMarkdownContent } from '@/components/news/NewsMarkdownContent'
import {
  getNewsCategoryLabelKey,
  getNewsStatusLabelKey,
  NEWS_CATEGORIES,
} from '@/components/news/news-labels'
import { useCreateNewsMutation, useUpdateNewsMutation } from '@/hooks/queries/useNews'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import type { NewsArticle, NewsCategory, NewsStatus } from '@/types/news'
import { NewsCoverField } from './NewsCoverField'
import {
  buildInitialNewsForm,
  newsFormSchema,
  toCreateNewsPayload,
  toUpdateNewsPayload,
  type NewsFormValues,
} from './news-form.schema'

const NEWS_STATUSES: readonly NewsStatus[] = ['draft', 'published', 'archived'] as const

interface NewsFormModalProps {
  readonly article?: NewsArticle
  readonly onClose: () => void
}

export function NewsFormModal({ article, onClose }: NewsFormModalProps) {
  const { t } = useTranslation('common')
  const isEdit = Boolean(article)
  const [form, setForm] = useState<NewsFormValues>(() => buildInitialNewsForm(article))
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write')

  const createMutation = useCreateNewsMutation()
  const updateMutation = useUpdateNewsMutation()
  const saving = createMutation.isPending || updateMutation.isPending

  const willTriggerLineNotify =
    form.status === 'published' && (!article || article.lineNotifiedAt === null)

  function handleFieldChange<K extends keyof NewsFormValues>(field: K, value: NewsFormValues[K]) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    setSubmitError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = newsFormSchema.safeParse(form)
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!nextErrors[key]) nextErrors[key] = issue.message
      }
      setFieldErrors(nextErrors)
      return
    }

    setSubmitError(null)
    try {
      if (isEdit && article) {
        await updateMutation.mutateAsync({
          newsId: article.newsId,
          payload: toUpdateNewsPayload(form),
        })
        toast.success(willTriggerLineNotify ? t('news.toast.createdAndPublished') : t('news.toast.updated'))
      } else {
        await createMutation.mutateAsync(toCreateNewsPayload(form))
        toast.success(willTriggerLineNotify ? t('news.toast.createdAndPublished') : t('news.toast.created'))
      }
      onClose()
    } catch (err) {
      setSubmitError(getApiError(err, t('error.unknown')))
    }
  }

  return (
    <Modal
      open
      title={isEdit ? t('news.form.editTitle') : t('news.form.createTitle')}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="outline-white" onClick={onClose} disabled={saving}>
            {t('button.cancel')}
          </Button>
          <Button type="submit" form="news-form" variant="primary" loading={saving}>
            {willTriggerLineNotify ? t('news.form.savePublish') : t('news.form.saveDraft')}
          </Button>
        </>
      }
    >
      <Form id="news-form" onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        {submitError ? <Alert tone="danger" description={submitError} /> : null}
        {willTriggerLineNotify ? (
          <Alert tone="info" description={t('news.form.publishLineNotice')} />
        ) : null}

        <FormField htmlFor="news-title" label={t('news.form.title')} error={fieldErrors.title} required>
          <Input
            id="news-title"
            value={form.title}
            placeholder={t('news.form.titlePlaceholder')}
            onChange={(e) => handleFieldChange('title', e.target.value)}
          />
        </FormField>

        <Grid cols={1} gap={4} className="sm:grid-cols-2">
          <FormField htmlFor="news-category" label={t('news.form.category')} error={fieldErrors.category} required>
            <Select
              id="news-category"
              value={form.category}
              onValueChange={(v) => handleFieldChange('category', v as NewsCategory)}
              options={NEWS_CATEGORIES.map((cat) => ({
                value: cat,
                label: t(getNewsCategoryLabelKey(cat)),
              }))}
            />
          </FormField>

          <FormField htmlFor="news-status" label={t('news.form.status')} error={fieldErrors.status} required>
            <Select
              id="news-status"
              value={form.status}
              onValueChange={(v) => handleFieldChange('status', v as NewsStatus)}
              options={NEWS_STATUSES.map((st) => ({
                value: st,
                label: t(getNewsStatusLabelKey(st)),
              }))}
            />
          </FormField>
        </Grid>

        <Switch
          id="news-is-pinned"
          checked={form.isPinned}
          onCheckedChange={(checked) => handleFieldChange('isPinned', checked)}
          label={t('news.form.isPinned')}
        />

        <NewsCoverField
          coverImageUrl={form.coverImageUrl}
          error={fieldErrors.coverImageUrl}
          onChange={(url, fileId) => {
            handleFieldChange('coverImageUrl', url)
            handleFieldChange('coverFileId', fileId)
          }}
        />

        <FormField htmlFor="news-summary" label={t('news.form.summary')} error={fieldErrors.summary} required>
          <Textarea
            id="news-summary"
            rows={2}
            value={form.summary}
            placeholder={t('news.form.summaryPlaceholder')}
            onChange={(e) => handleFieldChange('summary', e.target.value)}
          />
        </FormField>

        <FormField
          htmlFor="news-content"
          label={t('news.form.content')}
          hint={t('news.form.contentHint')}
          error={fieldErrors.content}
          required
        >
          <Box className="space-y-2">
            <Flex gap={2}>
              <Button
                type="button"
                size="sm"
                variant={editorTab === 'write' ? 'primary' : 'secondary'}
                onClick={() => setEditorTab('write')}
              >
                {t('news.form.tabWrite')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={editorTab === 'preview' ? 'primary' : 'secondary'}
                onClick={() => setEditorTab('preview')}
              >
                {t('news.form.tabPreview')}
              </Button>
            </Flex>

            {editorTab === 'write' ? (
              <Textarea
                id="news-content"
                rows={8}
                value={form.content}
                placeholder={t('news.form.contentPlaceholder')}
                onChange={(e) => handleFieldChange('content', e.target.value)}
              />
            ) : (
              <Box className="min-h-40 rounded-xl border border-line-subtle bg-surface-elevated p-4">
                {form.content.trim() ? (
                  <NewsMarkdownContent content={form.content} />
                ) : (
                  <Text size="sm" tone="muted">
                    {t('news.form.previewEmpty')}
                  </Text>
                )}
              </Box>
            )}
          </Box>
        </FormField>
      </Form>
    </Modal>
  )
}
