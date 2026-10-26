import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'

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
    <div className="mb-2 flex items-center gap-2 rounded-xl bg-black/40 p-2 border border-white/10 w-fit">
      <div className="relative h-14 w-14 sm:h-16 sm:w-16 overflow-hidden rounded-lg border border-white/20">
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
          className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white hover:bg-status-error-solid transition-colors p-0 border-0"
          aria-label={t('deletePhoto', 'Xóa ảnh')}
        >
          <X size={12} aria-hidden="true" />
        </Button>
      </div>
      <div className="flex flex-col text-xs pr-2">
        <span className="font-medium text-white max-w-32 sm:max-w-40 truncate">
          {selectedFile?.name}
        </span>
        <span className="text-fg-secondary">
          {((selectedFile?.size || 0) / 1024).toFixed(0)} KB
        </span>
      </div>
    </div>
  )
}
