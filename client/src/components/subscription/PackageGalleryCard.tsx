import { Calendar, Check, Expand, UserCheck, UserX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Image } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { Package } from '@/types/package'
import { cn } from '@/utils/cn'
import { formatVnd } from '@/utils/currency'

export interface PackageGalleryCardProps {
  item: Package
  index: number
  clonePosition?: 'leading' | 'trailing'
  isSelected: boolean
  isCurrent: boolean
  image: { src: string; alt: string }
  cardRef?: (node: HTMLElement | null) => void
  onViewImage: (index: number) => void
  onSelectPackage: (packageId: string) => void
}

function PackageCardBody({
  item,
  isSelected,
  isCurrent,
}: Readonly<{
  item: Package
  isSelected: boolean
  isCurrent: boolean
}>) {
  const { t } = useTranslation('member')

  return (
    <>
      <Text as="span" className="flex min-w-0 items-start justify-between gap-2">
        <Text as="span" className="min-w-0">
          <Text
            as="span"
            className="block overflow-hidden text-fg-primary font-heading font-bold text-sm text-ellipsis whitespace-nowrap"
          >
            {item.name}
          </Text>
          <Text as="span" className="flex items-center gap-1 mt-1 text-fg-secondary text-[11px]">
            <Calendar size={12} aria-hidden="true" />{' '}
            {t('packagePicker.days', { count: item.durationDays })}
          </Text>
        </Text>
        <Text as="span" className="shrink-0 text-action-accent font-heading font-bold text-sm">
          {formatVnd(item.price)}
        </Text>
      </Text>
      <Text as="span" className="flex flex-wrap gap-1.5">
        {item.includesPt ? (
          <Text
            as="span"
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-accent text-[10px] font-semibold"
          >
            <UserCheck size={11} aria-hidden="true" /> {t('packagePicker.withPt')}
          </Text>
        ) : (
          <Text
            as="span"
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-surface-card text-fg-secondary text-[10px] font-semibold"
          >
            <UserX size={11} aria-hidden="true" /> {t('packagePicker.selfTrain')}
          </Text>
        )}
        {isCurrent && (
          <Text
            as="span"
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-primary text-[10px] font-semibold"
          >
            {t('packagePicker.currentBadge')}
          </Text>
        )}
        {isSelected && (
          <Text
            as="span"
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-action-accent-soft text-action-accent text-[10px] font-semibold"
          >
            <Check size={13} aria-hidden="true" /> {t('packagePicker.selected')}
          </Text>
        )}
      </Text>
    </>
  )
}

export function PackageGalleryCard({
  item,
  index,
  clonePosition,
  isSelected,
  isCurrent,
  image,
  cardRef,
  onViewImage,
  onSelectPackage,
}: Readonly<PackageGalleryCardProps>) {
  const { t } = useTranslation('member')
  const isClone = Boolean(clonePosition)

  return (
    <li
      key={clonePosition ? `${clonePosition}-${item.packageId}` : item.packageId}
      ref={cardRef}
      className={cn(
        'rogym-package-gallery__card flex-[0_0_100%] overflow-hidden rounded-2xl border bg-surface-card transition-all duration-180 snap-center snap-always sm:basis-auto',
        isSelected
          ? 'border-action-accent shadow-[0_0_0_2px_var(--color-action-primary-soft-border)]'
          : 'border-line-subtle',
        isClone && 'pointer-events-none sm:hidden'
      )}
      aria-hidden={isClone || undefined}
      data-package-id={item.packageId}
      data-carousel-clone={clonePosition}
    >
      {isClone ? (
        <>
          <Box className="group relative block w-full aspect-[3/2] overflow-hidden border-0 bg-surface-card-inset cursor-zoom-in">
            <Image
              src={image.src}
              alt=""
              fit="cover"
              className="w-full h-full object-cover transition-transform duration-220 group-hover:scale-105"
              containerClassName="w-full h-full"
            />
            <Text
              as="span"
              className="absolute right-2 bottom-2 grid h-7.5 w-7.5 place-items-center rounded-full bg-surface-overlay text-fg-primary"
              aria-hidden="true"
            >
              <Expand size={16} />
            </Text>
          </Box>
          <Flex
            direction="column"
            justify="between"
            className="w-full min-h-28 gap-2.5 p-3 sm:p-3.5 border-0 bg-transparent text-inherit text-left"
          >
            <PackageCardBody item={item} isSelected={isSelected} isCurrent={isCurrent} />
          </Flex>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="plain"
            className="group relative block w-full aspect-[3/2] overflow-hidden border-0 bg-surface-card-inset cursor-zoom-in focus-visible:outline-2 focus-visible:outline-action-accent focus-visible:-outline-offset-2"
            aria-label={t('packagePicker.viewImage', { name: item.name })}
            onClick={() => onViewImage(index)}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fit="cover"
              className="w-full h-full object-cover transition-transform duration-220 group-hover:scale-105 group-focus-visible:scale-105"
              containerClassName="w-full h-full"
            />
            <Text
              as="span"
              className="absolute right-2 bottom-2 grid h-7.5 w-7.5 place-items-center rounded-full bg-surface-overlay text-fg-primary"
              aria-hidden="true"
            >
              <Expand size={16} />
            </Text>
          </Button>
          <Button
            type="button"
            variant="plain"
            className="flex w-full min-h-28 flex-col justify-between gap-2.5 p-3 sm:p-3.5 border-0 bg-transparent text-inherit text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-action-accent focus-visible:-outline-offset-2"
            aria-pressed={isSelected}
            onClick={() => onSelectPackage(item.packageId)}
          >
            <PackageCardBody item={item} isSelected={isSelected} isCurrent={isCurrent} />
          </Button>
        </>
      )}
    </li>
  )
}
