import { Download, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { useTranslation } from 'react-i18next'

export interface ChatImageModalProps {
  open: boolean
  imageUrl: string | null
  altText?: string
  onClose: () => void
}

export function ChatImageModal({ open, imageUrl, altText, onClose }: Readonly<ChatImageModalProps>) {
  const { t } = useTranslation('chat')

  if (!imageUrl) return null

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `gym-chat-image-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(blobUrl)
    } catch {
      // Fallback nếu có CORS hạn chế: mở trong tab mới
      window.open(imageUrl, '_blank')
    }
  }

  return (
    <Modal
      open={open}
      title={t('viewImage', 'Xem ảnh')}
      size="xl"
      onClose={onClose}
      footer={
        <Flex align="center" justify="between" className="w-full">
          <Button
            variant="outline-white"
            size="sm"
            onClick={handleDownload}
            leftIcon={<Download size={15} />}
          >
            {t('downloadImage', 'Tải ảnh về')}
          </Button>
          <Flex align="center" gap={2}>
            <Button
              variant="text-muted"
              size="sm"
              onClick={() => window.open(imageUrl, '_blank')}
              leftIcon={<ExternalLink size={15} />}
            >
              {t('openInNewTab', 'Mở tab mới')}
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              {t('cancel', 'Đóng')}
            </Button>
          </Flex>
        </Flex>
      }
    >
      <figure className="flex items-center justify-center min-h-72 max-h-[70vh] overflow-hidden rounded-xl bg-surface-sunken p-2">
        <Image
          src={imageUrl}
          alt={altText ?? t('imageDetail')}
          fit="contain"
          radius="lg"
          className="max-h-[68vh] w-auto max-w-full shadow-2xl transition-all"
        />
      </figure>
    </Modal>
  )
}
