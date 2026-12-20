import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export interface ChatImagePreviewProps {
  previewUrl: string
  selectedFile: File | null
  onRemove: () => void
}

export function ChatImagePreview({
  previewUrl,
  selectedFile,
  onRemove,
}: Readonly<ChatImagePreviewProps>) {
  const { t } = useTranslation('chat')

  return (
    <figure className="mb-2 flex items-center gap-2 rounded-xl bg-surface-sunken p-2 border border-line-subtle w-fit">
      <Box className="relative h-14 w-14 sm:h-16 sm:w-16 overflow-hidden rounded-lg border border-line-default">
        <Image
          src={previewUrl}
          alt="Preview"
          aspectRatio="1/1"
          fit="cover"
          className="h-full w-full"
          containerClassName="h-full w-full"
        />
        <Button
          variant="icon"
          size="xs"
          onClick={onRemove}
          className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-surface-overlay text-fg-primary hover:bg-status-danger-solid hover:text-status-danger-on-solid transition-colors p-0 border-0"
          aria-label={t('deletePhoto', 'Xóa ảnh')}
        >
          <X size={12} aria-hidden="true" />
        </Button>
      </Box>
      <figcaption className="flex flex-col text-xs pr-2">
        <Text className="text-xs font-medium text-fg-primary max-w-32 sm:max-w-40 truncate">
          {selectedFile?.name}
        </Text>
        <Text className="text-xs text-fg-secondary">
          {((selectedFile?.size || 0) / 1024).toFixed(0)} KB
        </Text>
      </figcaption>
    </figure>
  )
}
