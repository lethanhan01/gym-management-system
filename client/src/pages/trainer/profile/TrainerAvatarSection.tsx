import { type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { Camera, LoaderCircle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar } from '@/components/ui/data-display'
import { Input } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'

interface TrainerAvatarSectionProps {
  avatarSrc: string | null
  liveFullName: string
  avatarUploading: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  handleAvatarFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  setAvatarRemoveOpen: (open: boolean) => void
}

export function TrainerAvatarSection({
  avatarSrc,
  liveFullName,
  avatarUploading,
  fileInputRef,
  handleAvatarFileChange,
  setAvatarRemoveOpen,
}: Readonly<TrainerAvatarSectionProps>) {
  const { t } = useTranslation('trainer')
  return (
    <section className="mb-6 flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-surface-sunken border border-line-subtle">
      <Box className="relative group">
        <Avatar
          src={avatarSrc}
          name={liveFullName}
          size="xl"
          shape="circle"
          tone="accent"
          className="ring-2 ring-action-accent/30 shadow-lg"
        />
        {avatarUploading && (
          <Flex
            align="center"
            justify="center"
            className="absolute inset-0 rounded-full bg-surface-overlay backdrop-blur-xs"
          >
            <LoaderCircle size={22} className="animate-spin text-action-accent" />
          </Flex>
        )}
      </Box>

      <Flex
        direction="column"
        className="flex-1 items-center sm:items-start text-center sm:text-left space-y-2"
      >
        <Flex align="center" gap={2} wrap="wrap" className="justify-center sm:justify-start">
          <Input
            id="trainer-avatar-upload"
            aria-label={t('profile.avatar.change')}
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarFileChange}
            disabled={avatarUploading}
          />
          <Button
            variant="outline-white"
            size="xs"
            leftIcon={<Camera size={14} />}
            onClick={() => fileInputRef.current?.click()}
            disabled={avatarUploading}
          >
            {avatarUploading ? t('profile.avatar.uploading') : t('profile.avatar.change')}
          </Button>

          {avatarSrc && (
            <Button
              variant="danger"
              size="xs"
              leftIcon={<Trash2 size={13} />}
              onClick={() => setAvatarRemoveOpen(true)}
              disabled={avatarUploading}
            >
              {t('profile.avatar.remove')}
            </Button>
          )}
        </Flex>
        <p className="text-[11px] text-fg-muted leading-relaxed">{t('profile.avatar.hint')}</p>
      </Flex>
    </section>
  )
}
