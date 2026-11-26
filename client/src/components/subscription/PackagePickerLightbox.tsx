import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { Portal } from 'radix-ui'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'

export type GalleryImage = {
  src: string
  alt: string
}

export interface PackagePickerLightboxProps {
  images: GalleryImage[]
  activeIndex: number | null
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}

export function PackagePickerLightbox({
  images,
  activeIndex,
  onClose,
  onPrevious,
  onNext,
}: Readonly<PackagePickerLightboxProps>) {
  const { t } = useTranslation('member')
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const isOpen = activeIndex !== null
  const image = activeIndex === null ? null : images[activeIndex]
  const displayedIndex = activeIndex ?? 0

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen || !image) return null

  return (
    <Portal.Root>
      <dialog
        open
        aria-modal="true"
        aria-label={t('packagePicker.lightbox.dialogLabel')}
        className="fixed inset-0 z-modal m-0 flex h-full w-full max-h-none max-w-none items-center justify-center border-0 bg-surface-overlay p-4 backdrop-blur-sm animate-in fade-in duration-200"
        onCancel={(event) => {
          event.preventDefault()
          onClose()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose()
          }
        }}
      >
        <figure className="relative grid w-[min(92vw,1000px)] max-h-[90dvh] place-items-center animate-in zoom-in-95 duration-200">
          <Button
            ref={closeButtonRef}
            type="button"
            variant="icon"
            size="compact"
            className="absolute top-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
            aria-label={t('packagePicker.lightbox.close')}
            onClick={onClose}
          >
            <X size={20} />
          </Button>
          <Button
            type="button"
            variant="icon"
            size="compact"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
            aria-label={t('packagePicker.lightbox.previous')}
            onClick={onPrevious}
          >
            <ArrowLeft size={22} />
          </Button>
          <Image
            key={activeIndex}
            src={image.src}
            alt={image.alt}
            fit="contain"
            radius="xl"
            className="rogym-package-lightbox__image block max-w-full max-h-[86dvh] shadow-glass"
            containerClassName="flex items-center justify-center max-w-full max-h-[86dvh]"
          />
          <Button
            type="button"
            variant="icon"
            size="compact"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
            aria-label={t('packagePicker.lightbox.next')}
            onClick={onNext}
          >
            <ArrowRight size={22} />
          </Button>
          <figcaption className="absolute bottom-3 left-1/2 -translate-x-1/2 m-0 rounded-full px-2.5 py-1 bg-surface-overlay text-fg-primary text-xs">
            {t('packagePicker.lightbox.counter', { current: displayedIndex + 1, total: images.length })}
          </figcaption>
        </figure>
      </dialog>
    </Portal.Root>
  )
}
