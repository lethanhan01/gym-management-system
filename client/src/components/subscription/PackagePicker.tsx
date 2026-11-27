import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Grid } from '@/components/ui/layout'
import type { Package } from '@/types/package'
import { parsePackageBenefits } from '@/utils/package'
import strengthImage from '@/assets/package-gallery/package-strength.jpg'
import cardioImage from '@/assets/package-gallery/package-cardio.jpg'
import trainingImage from '@/assets/package-gallery/package-training.jpg'
import recoveryImage from '@/assets/package-gallery/package-recovery.jpg'
import { PackageGalleryCard } from './PackageGalleryCard'
import { PackagePickerDetails } from './PackagePickerDetails'
import { PackagePickerLightbox } from './PackagePickerLightbox'

const PACKAGE_IMAGES = [strengthImage, cardioImage, trainingImage, recoveryImage]
const CAROUSEL_SETTLE_DELAY_MS = 150

type CarouselScrollBehavior = 'auto' | 'smooth'

export function PackagePickerSkeleton() {
  return (
    <Grid cols={2} mdCols={4} gap={4}>
      {[0, 1, 2, 3].map((item) => (
        <Box
          key={item}
          className="h-56 animate-pulse rounded-2xl bg-surface-card/60"
        />
      ))}
    </Grid>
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
    window.addEventListener('resize', recenterWhenCarouselAppears, { passive: true })

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', recenterWhenCarouselAppears)
    }
  }, [centerPackage, selectedId])

  useEffect(() => () => {
    if (scrollSettleTimeoutRef.current !== null) window.clearTimeout(scrollSettleTimeoutRef.current)
  }, [])

  return (
    <section className="space-y-5">
      <Box className="min-w-0 max-w-full">
        <ul
          ref={galleryRef}
          className="flex gap-3 overflow-x-auto box-border max-w-full py-0.5 px-[11%] scroll-px-[11%] snap-x snap-mandatory [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:p-0 sm:scroll-px-0 sm:snap-none lg:grid-cols-4"
          aria-label={t('packagePicker.galleryLabel')}
          onScroll={handleGalleryScroll}
        >
          {galleryEntries.map(({ item, index, clonePosition }) => (
            <PackageGalleryCard
              key={clonePosition ? `${clonePosition}-${item.packageId}` : item.packageId}
              item={item}
              index={index}
              clonePosition={clonePosition}
              isSelected={item.packageId === selectedId}
              isCurrent={item.packageId === currentPackageId}
              image={galleryImages[index]}
              cardRef={
                clonePosition
                  ? undefined
                  : (node) => {
                      if (node) cardRefs.current.set(item.packageId, node)
                      else cardRefs.current.delete(item.packageId)
                    }
              }
              onViewImage={setActiveImageIndex}
              onSelectPackage={handlePackageSelect}
            />
          ))}
        </ul>
      </Box>

      <PackagePickerDetails
        selectedPackage={selectedPackage}
        benefits={benefits}
        startDate={startDate}
        endDate={endDate}
        endDateLabel={endDateLabel}
        onContinue={onContinue}
      />

      <PackagePickerLightbox
        images={galleryImages}
        activeIndex={activeImageIndex}
        onClose={() => setActiveImageIndex(null)}
        onPrevious={() => moveLightbox(-1)}
        onNext={() => moveLightbox(1)}
      />
    </section>
  )
}
