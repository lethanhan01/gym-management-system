import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { cn } from '@/utils/cn'

const CLOSE_DURATION_MS = 180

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
  // rogym-convention-exempt: NO_BYPASS_PORTAL_OVERLAYS native HTML5 dialog element uses native top-layer via showModal
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isClosing, setIsClosing] = useState(false)
  const finishClose = useCallback(() => {
    const dialog = dialogRef.current
    if (dialog?.open) {
      dialog.close()
      return
    }
    setIsClosing(false)
    onClose()
  }, [onClose])

  const requestClose = useCallback(() => {
    if (activeIndex === null || isClosing) return
    setIsClosing(true)
    window.setTimeout(finishClose, CLOSE_DURATION_MS)
  }, [activeIndex, isClosing, finishClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (activeIndex === null || !dialog) return
    if (!dialog.open) {
      dialog.showModal()
    }
    const handleClick = (event: MouseEvent) => {
      if (event.target === dialog) requestClose()
    }
    dialog.addEventListener('click', handleClick)
    return () => {
      dialog.removeEventListener('click', handleClick)
    }
  }, [activeIndex, requestClose])

  function handleNativeClose() {
    if (!isClosing) onClose()
    setIsClosing(false)
  }

  const image = activeIndex === null ? null : images[activeIndex]
  const displayedIndex = activeIndex ?? 0
  const { t } = useTranslation('member')

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={t('packagePicker.lightbox.dialogLabel')}
      className={cn(
        'fixed inset-0 m-auto max-w-none w-[min(92vw,1000px)] max-h-[90dvh] overflow-visible border-0 bg-transparent p-0 transition-all duration-200 backdrop:bg-surface-overlay backdrop:backdrop-blur-sm',
        isClosing ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      )}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      onClose={handleNativeClose}
    >
      {image && (
        <div className="relative grid max-h-[90dvh] place-items-center">
          <Button
            type="button"
            variant="icon"
            size="compact"
            className="absolute top-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
            aria-label={t('packagePicker.lightbox.close')}
            onClick={requestClose}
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
          <p className="absolute bottom-3 left-1/2 -translate-x-1/2 m-0 rounded-full px-2.5 py-1 bg-surface-overlay text-fg-primary text-xs">
            {t('packagePicker.lightbox.counter', { current: displayedIndex + 1, total: images.length })}
          </p>
        </div>
      )}
    </dialog>
  )
}
