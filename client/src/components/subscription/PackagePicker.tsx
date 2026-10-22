import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Calendar, Check, CheckCircle2, Expand, UserCheck, UserX, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { cn } from '@/utils/cn'
import type { Package } from '@/services/package.service'
import { formatVnd } from '@/utils/currency'
import { parsePackageBenefits } from '@/utils/package'
import { formatDate } from '@/utils/date'
import strengthImage from '@/assets/package-gallery/package-strength.jpg'
import cardioImage from '@/assets/package-gallery/package-cardio.jpg'
import trainingImage from '@/assets/package-gallery/package-training.jpg'
import recoveryImage from '@/assets/package-gallery/package-recovery.jpg'

const PACKAGE_IMAGES = [strengthImage, cardioImage, trainingImage, recoveryImage]
const CLOSE_DURATION_MS = 180
const CAROUSEL_SETTLE_DELAY_MS = 150

type CarouselScrollBehavior = 'auto' | 'smooth'

type GalleryImage = {
  src: string
  alt: string
}

function PackageImageLightbox({
  images,
  activeIndex,
  onClose,
  onPrevious,
  onNext,
}: Readonly<{
  images: GalleryImage[]
  activeIndex: number | null
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}>) {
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
            className="absolute top-3 right-3 z-10 grid h-[42px] w-[42px] place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
            aria-label={t('packagePicker.lightbox.close')}
            onClick={requestClose}
          >
            <X size={20} />
          </Button>
          <Button
            type="button"
            variant="icon"
            size="compact"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 grid h-[42px] w-[42px] place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
            aria-label={t('packagePicker.lightbox.previous')}
            onClick={onPrevious}
          >
            <ArrowLeft size={22} />
          </Button>
          <Image key={activeIndex} src={image.src} alt={image.alt} fit="contain" radius="xl" className="rogym-package-lightbox__image block max-w-full max-h-[86dvh] shadow-glass" containerClassName="flex items-center justify-center max-w-full max-h-[86dvh]" />
          <Button
            type="button"
            variant="icon"
            size="compact"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 grid h-[42px] w-[42px] place-items-center rounded-full border border-line-strong bg-surface-overlay text-fg-primary cursor-pointer hover:bg-surface-elevated transition-colors p-0"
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

export function PackagePickerSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[220px] animate-pulse rounded-2xl bg-card/60"
        />
      ))}
    </div>
  )
}

function selectedCardBehavior(): CarouselScrollBehavior {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth'
}

export function PackagePicker({
  packages,
  selectedId,
  onSelect,
  currentPackageId,
  startDate,
  endDate,
  endDateLabel,
  onContinue,
}: Readonly<{
  packages: Package[]
  selectedId: string
  onSelect: (packageId: string) => void
  currentPackageId?: string
  startDate: Date
  endDate: Date | null
  endDateLabel: string
  onContinue: () => void
}>) {
  const { t } = useTranslation('member')
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null)
  const galleryRef = useRef<HTMLUListElement>(null)
  const cardRefs = useRef(new Map<string, HTMLElement>())
  const hasInitialSelectionRef = useRef(false)
  const previousSelectedIdRef = useRef<string | null>(null)
  const pendingSelectionRef = useRef<string | null>(null)
  const scrollSettleTimeoutRef = useRef<number | null>(null)
  const selectedPackage = packages.find((item) => item.packageId === selectedId) ?? null
  const galleryImages = packages.map((item, index) => ({
    src: PACKAGE_IMAGES[index % PACKAGE_IMAGES.length],
    alt: t('packagePicker.imageAlt', { name: item.name }),
  }))
  const benefits = parsePackageBenefits(selectedPackage?.benefits ?? null)
  const galleryEntries = packages.length > 1
    ? [
        { item: packages.at(-1)!, index: packages.length - 1, clonePosition: 'leading' as const },
        ...packages.map((item, index) => ({ item, index, clonePosition: undefined })),
        { item: packages[0], index: 0, clonePosition: 'trailing' as const },
      ]
    : packages.map((item, index) => ({ item, index, clonePosition: undefined }))

  function moveLightbox(direction: -1 | 1) {
    setActiveImageIndex((index) => {
      if (index === null || galleryImages.length === 0) return null
      return (index + direction + galleryImages.length) % galleryImages.length
    })
  }

  const centerPackage = useCallback((packageId: string, behavior: CarouselScrollBehavior) => {
    const gallery = galleryRef.current
    const card = cardRefs.current.get(packageId)
    if (!gallery || !card || gallery.scrollWidth <= gallery.clientWidth + 1) return

    const maxScrollLeft = gallery.scrollWidth - gallery.clientWidth
    const targetScrollLeft = card.offsetLeft - (gallery.clientWidth - card.offsetWidth) / 2
    gallery.scrollTo({
      left: Math.min(Math.max(targetScrollLeft, 0), maxScrollLeft),
      behavior,
    })
  }, [])


  function handlePackageSelect(packageId: string) {
    centerPackage(packageId, selectedCardBehavior())
    if (packageId !== selectedId) pendingSelectionRef.current = packageId
    onSelect(packageId)
  }

  const settleCarousel = useCallback(() => {
    const gallery = galleryRef.current
    if (!gallery || packages.length < 2 || gallery.scrollWidth <= gallery.clientWidth + 1) return

    const viewportCenter = gallery.scrollLeft + gallery.clientWidth / 2
    const centeredCard = Array.from(gallery.querySelectorAll<HTMLElement>('[data-package-id]'))
      .reduce<HTMLElement | null>((closest, card) => {
        if (!closest) return card
        const cardDistance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - viewportCenter)
        const closestDistance = Math.abs(closest.offsetLeft + closest.offsetWidth / 2 - viewportCenter)
        return cardDistance < closestDistance ? card : closest
      }, null)
    const packageId = centeredCard?.dataset.packageId
    if (!packageId) return

    if (centeredCard.dataset.carouselClone) centerPackage(packageId, 'auto')
    if (packageId !== selectedId) {
      pendingSelectionRef.current = packageId
      onSelect(packageId)
    }
  }, [centerPackage, onSelect, packages.length, selectedId])

  function handleGalleryScroll() {
    if (scrollSettleTimeoutRef.current !== null) window.clearTimeout(scrollSettleTimeoutRef.current)
    scrollSettleTimeoutRef.current = window.setTimeout(() => {
      scrollSettleTimeoutRef.current = null
      settleCarousel()
    }, CAROUSEL_SETTLE_DELAY_MS)
  }

  useLayoutEffect(() => {
    if (!selectedId || !cardRefs.current.has(selectedId)) return

    if (!hasInitialSelectionRef.current) {
      const isInteractionInitiatedSelection = pendingSelectionRef.current === selectedId
      centerPackage(selectedId, isInteractionInitiatedSelection ? selectedCardBehavior() : 'auto')
      pendingSelectionRef.current = null
      hasInitialSelectionRef.current = true
      previousSelectedIdRef.current = selectedId
      return
    }

    if (previousSelectedIdRef.current !== selectedId) {
      if (pendingSelectionRef.current !== selectedId) {
        centerPackage(selectedId, selectedCardBehavior())
      }
      pendingSelectionRef.current = null
      previousSelectedIdRef.current = selectedId
    }
  }, [centerPackage, packages, selectedId])

  useEffect(() => {
    const gallery = galleryRef.current
    if (!gallery) return

    let wasOverflowing = gallery.scrollWidth > gallery.clientWidth + 1
    const recenterWhenCarouselAppears = () => {
      const isOverflowing = gallery.scrollWidth > gallery.clientWidth + 1
      if (isOverflowing && !wasOverflowing && selectedId) centerPackage(selectedId, 'auto')
      wasOverflowing = isOverflowing
    }

    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(recenterWhenCarouselAppears)
    observer?.observe(gallery)
    window.addEventListener('resize', recenterWhenCarouselAppears)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', recenterWhenCarouselAppears)
    }
  }, [centerPackage, selectedId])

  useEffect(() => () => {
    if (scrollSettleTimeoutRef.current !== null) window.clearTimeout(scrollSettleTimeoutRef.current)
  }, [])

  return (
    <div className="space-y-5">
      <div className="min-w-0 max-w-full">
        <ul
          ref={galleryRef}
          className="flex gap-3 overflow-x-auto box-border max-w-full py-0.5 px-[11%] scroll-px-[11%] snap-x snap-mandatory [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:p-0 sm:scroll-px-0 sm:snap-none lg:grid-cols-4"
          aria-label={t('packagePicker.galleryLabel')}
          onScroll={handleGalleryScroll}
        >
          {galleryEntries.map(({ item, index, clonePosition }) => {
          const isClone = Boolean(clonePosition)
          const isSelected = item.packageId === selectedId
          const isCurrent = item.packageId === currentPackageId
          const image = galleryImages[index]

          return (
            <li
              key={clonePosition ? `${clonePosition}-${item.packageId}` : item.packageId}
              ref={isClone ? undefined : (node) => {
                if (node) cardRefs.current.set(item.packageId, node)
                else cardRefs.current.delete(item.packageId)
              }}
              className={cn(
                'rogym-package-gallery__card flex-[0_0_100%] overflow-hidden rounded-2xl border bg-surface-card transition-all duration-180 snap-center snap-always sm:basis-auto',
                isSelected ? 'border-action-accent shadow-[0_0_0_2px_var(--color-action-primary-soft-border)]' : 'border-line-subtle',
                isClone && 'pointer-events-none sm:hidden'
              )}
              aria-hidden={isClone || undefined}
              data-package-id={item.packageId}
              data-carousel-clone={clonePosition}
            >
              {isClone ? (
                <>
                  <div className="group relative block w-full aspect-[3/2] overflow-hidden border-0 bg-surface-card-inset cursor-zoom-in">
                    <Image src={image.src} alt="" fit="cover" className="w-full h-full object-cover transition-transform duration-220 group-hover:scale-105" containerClassName="w-full h-full" />
                    <span className="absolute right-2 bottom-2 grid h-[30px] w-[30px] place-items-center rounded-full bg-surface-overlay text-fg-primary"><Expand size={16} /></span>
                  </div>
                  <div className="flex w-full min-h-[116px] flex-col justify-between gap-2.5 p-3 sm:p-3.5 border-0 bg-transparent text-inherit text-left">
                    <span className="flex min-w-0 items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block overflow-hidden text-fg-primary font-display text-[15px] text-ellipsis whitespace-nowrap">{item.name}</span>
                        <span className="flex items-center gap-1 mt-1 text-fg-secondary text-[11px]"><Calendar size={12} /> {t('packagePicker.days', { count: item.durationDays })}</span>
                      </span>
                      <span className="shrink-0 text-action-accent font-display text-[15px]">{formatVnd(item.price)}</span>
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      {item.includesPt ? <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-accent text-[10px] font-semibold"><UserCheck size={11} /> {t('packagePicker.withPt')}</span> : <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-surface-card text-fg-secondary text-[10px] font-semibold"><UserX size={11} /> {t('packagePicker.selfTrain')}</span>}
                      {isCurrent && <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-primary text-[10px] font-semibold">{t('packagePicker.currentBadge')}</span>}
                      {isSelected && <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-accent text-[10px] font-semibold"><Check size={13} /> {t('packagePicker.selected')}</span>}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="plain"
                    className="group relative block w-full aspect-[3/2] overflow-hidden border-0 bg-surface-card-inset cursor-zoom-in focus-visible:outline-2 focus-visible:outline-action-accent focus-visible:-outline-offset-2"
                    aria-label={t('packagePicker.viewImage', { name: item.name })}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <Image src={image.src} alt={image.alt} fit="cover" className="w-full h-full object-cover transition-transform duration-220 group-hover:scale-105 group-focus-visible:scale-105" containerClassName="w-full h-full" />
                    <span className="absolute right-2 bottom-2 grid h-[30px] w-[30px] place-items-center rounded-full bg-surface-overlay text-fg-primary" aria-hidden="true"><Expand size={16} /></span>
                  </Button>
                  <Button
                    type="button"
                    variant="plain"
                    className="flex w-full min-h-[116px] flex-col justify-between gap-2.5 p-3 sm:p-3.5 border-0 bg-transparent text-inherit text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-action-accent focus-visible:-outline-offset-2"
                    aria-pressed={isSelected}
                    onClick={() => handlePackageSelect(item.packageId)}
                  >
                    <span className="flex min-w-0 items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block overflow-hidden text-fg-primary font-display text-[15px] text-ellipsis whitespace-nowrap">{item.name}</span>
                        <span className="flex items-center gap-1 mt-1 text-fg-secondary text-[11px]"><Calendar size={12} /> {t('packagePicker.days', { count: item.durationDays })}</span>
                      </span>
                      <span className="shrink-0 text-action-accent font-display text-[15px]">{formatVnd(item.price)}</span>
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      {item.includesPt ? <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-accent text-[10px] font-semibold"><UserCheck size={11} /> {t('packagePicker.withPt')}</span> : <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-surface-card text-fg-secondary text-[10px] font-semibold"><UserX size={11} /> {t('packagePicker.selfTrain')}</span>}
                      {isCurrent && <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-primary text-[10px] font-semibold">{t('packagePicker.currentBadge')}</span>}
                      {isSelected && <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-accent text-[10px] font-semibold"><Check size={13} /> {t('packagePicker.selected')}</span>}
                    </span>
                  </Button>
                </>
              )}
            </li>
          )
          })}
        </ul>
      </div>

      <div className="rogym-package-picker__details rounded-2xl border border-line-subtle bg-surface-card p-5 sm:p-6 shadow-sm">
        {selectedPackage ? (
          <>
            <div className="mb-4 border-b border-line-subtle pb-4">
              <p className="mb-1 text-xs text-fg-secondary">{t('packagePicker.selectedLabel')}</p>
              <p className="text-base font-bold text-fg-primary">{selectedPackage.name}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 text-xs text-fg-secondary"><Calendar size={10} /> {t('packagePicker.days', { count: selectedPackage.durationDays })}</span>
                <span className="text-base text-action-primary font-display">{formatVnd(selectedPackage.price)}</span>
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-fg-secondary">{t('packagePicker.benefits')}</p>
              {benefits.length ? (
                <ul className="grid gap-2.5 md:grid-cols-2">
                  {benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm text-fg-primary/80">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-action-primary" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-fg-muted">{t('packagePicker.noBenefits')}</p>}
            </div>
            <div className="mt-5 flex flex-col gap-4 border-t border-line-subtle pt-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-1.5 text-xs text-fg-secondary">
                <div className="flex justify-between gap-8"><span>{t('packagePicker.start')}</span><span className="text-fg-primary">{formatDate(startDate)}</span></div>
                {endDate && <div className="flex justify-between gap-8"><span>{endDateLabel}</span><span className="text-fg-primary">{formatDate(endDate)}</span></div>}
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={onContinue}
                className="justify-center sm:min-w-48"
              >
                {t('packagePicker.continue')} <ArrowRight size={15} />
              </Button>
            </div>
          </>
        ) : <p className="py-8 text-center text-sm text-fg-muted">{t('packagePicker.scrollToSelect')}</p>}
      </div>

      <PackageImageLightbox
        images={galleryImages}
        activeIndex={activeImageIndex}
        onClose={() => setActiveImageIndex(null)}
        onPrevious={() => moveLightbox(-1)}
        onNext={() => moveLightbox(1)}
      />
    </div>
  )
}
