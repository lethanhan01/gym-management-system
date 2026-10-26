import { useTranslation } from 'react-i18next'
import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { FormField, Input, Label } from '@/components/ui/forms'
import { Box, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

interface FeedbackPhotoUploadProps {
  images: string[]
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemove: (idx: number) => void
}

export function FeedbackPhotoUpload({
  images,
  onUpload,
  onRemove,
}: Readonly<FeedbackPhotoUploadProps>) {
  const { t } = useTranslation('member')

  return (
    <FormField label={t('feedback.send.uploadTitle')} hint={t('feedback.send.uploadHint')}>
      <Grid cols={3} gap={3} className="gap-2.5 sm:gap-3">
        {images.map((imgUrl, idx) => (
          <Box
            key={imgUrl}
            className="relative group aspect-square sm:aspect-video rounded-xl overflow-hidden border border-border-default bg-surface-card"
          >
            <Image
              src={imgUrl}
              alt="attachment preview"
              fit="cover"
              containerClassName="w-full h-full"
            />
            <Button
              variant="plain"
              size="compact"
              type="button"
              aria-label={t('feedback.send.removeImage', 'Xóa ảnh')}
              onClick={() => onRemove(idx)}
              className="absolute top-1 right-1 p-1 rounded-full bg-overlay-dark text-fg-primary hover:bg-status-danger-solid transition-colors"
              title={t('feedback.send.removeImage')}
            >
              <X size={14} />
            </Button>
          </Box>
        ))}

        {images.length < 3 && (
          <Label className="flex flex-col items-center justify-center aspect-square sm:aspect-video rounded-xl border border-dashed border-border-default hover:border-action-accent bg-surface-card hover:bg-surface-elevated cursor-pointer transition-all text-fg-muted hover:text-action-accent p-2">
            <ImagePlus size={22} className="mb-1 shrink-0" />
            <Text
              as="span"
              size="xs"
              weight="medium"
              className="text-center px-1 truncate max-w-full"
            >
              {t('feedback.send.uploadAdd', 'Thêm ảnh')}
            </Text>
            <Input
              aria-label={t('feedback.send.uploadAdd', 'Thêm ảnh')}
              type="file"
              accept="image/*"
              multiple
              onChange={onUpload}
              className="hidden"
            />
          </Label>
        )}
      </Grid>
    </FormField>
  )
}
