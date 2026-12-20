import { useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ImagePlus, Link2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { FormField, Input, Label } from '@/components/ui/forms'
import { Box, Flex, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { useUploadNewsCoverMutation } from '@/hooks/queries/useNews'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { resolveNewsCoverSrc } from '@/utils/news-markdown'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_COVER_BYTES = 5 * 1024 * 1024

interface NewsCoverFieldProps {
  readonly coverImageUrl: string
  readonly error?: string
  readonly onChange: (url: string, fileId: string | null) => void
}

export function NewsCoverField({ coverImageUrl, error, onChange }: NewsCoverFieldProps) {
  const { t } = useTranslation('common')
  const [mode, setMode] = useState<'upload' | 'url'>(() =>
    coverImageUrl.startsWith('http') ? 'url' : 'upload'
  )
  const uploadMutation = useUploadNewsCoverMutation()
  const previewSrc = resolveNewsCoverSrc(coverImageUrl)

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error(t('news.form.coverInvalidType'))
      return
    }
    if (file.size > MAX_COVER_BYTES) {
      toast.error(t('news.form.coverTooLarge'))
      return
    }

    try {
      const uploaded = await uploadMutation.mutateAsync(file)
      onChange(uploaded.url, uploaded.fileId)
      toast.success(t('news.toast.coverUploaded'))
    } catch (err) {
      toast.error(getApiError(err, t('error.unknown')))
    }
  }

  return (
    <FormField htmlFor="news-cover-url" label={t('news.form.coverLabel')} error={error}>
      <VStack gap={3}>
        <Flex gap={2} wrap="wrap">
          <Button
            type="button"
            size="sm"
            variant={mode === 'upload' ? 'primary' : 'secondary'}
            leftIcon={<ImagePlus size={14} />}
            onClick={() => setMode('upload')}
          >
            {t('news.form.coverModeUpload')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'url' ? 'primary' : 'secondary'}
            leftIcon={<Link2 size={14} />}
            onClick={() => setMode('url')}
          >
            {t('news.form.coverModeUrl')}
          </Button>
          {coverImageUrl ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              leftIcon={<Trash2 size={14} />}
              onClick={() => onChange('', null)}
            >
              {t('news.form.coverRemove')}
            </Button>
          ) : null}
        </Flex>

        {mode === 'upload' ? (
          <Label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line-default bg-surface-elevated px-4 py-3 text-sm text-fg-secondary transition-colors hover:border-action-accent hover:text-action-accent">
            <ImagePlus size={18} aria-hidden="true" />
            <Text as="span" size="sm" weight="medium">
              {uploadMutation.isPending
                ? t('news.form.coverUploading')
                : t('news.form.coverUploadBtn')}
            </Text>
            <Input
              aria-label={t('news.form.coverUploadBtn')}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploadMutation.isPending}
              onChange={(e) => void handleFileSelect(e)}
              className="hidden"
            />
          </Label>
        ) : (
          <Input
            id="news-cover-url"
            value={coverImageUrl}
            placeholder={t('news.form.coverUrlPlaceholder')}
            onChange={(e) => onChange(e.target.value, null)}
          />
        )}

        {previewSrc ? (
          <Box className="aspect-video w-full max-w-sm overflow-hidden rounded-xl border border-line-subtle bg-surface-elevated">
            <Image
              src={previewSrc}
              alt={t('news.form.coverLabel')}
              fit="cover"
              containerClassName="h-full w-full"
            />
          </Box>
        ) : null}
      </VStack>
    </FormField>
  )
}
