import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUpDown, Check, Users, UserX } from 'lucide-react'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { SearchToolbar } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { Spinner } from '@/components/shared/spinner/Spinner'
import { formatVnd } from '@/utils/currency'
import { parsePackageBenefits } from '@/utils/package'

export interface AvailablePackagesModalProps {
  open: boolean
  onClose: () => void
}

type PtFilterOption = 'all' | 'pt' | 'no-pt'

const NEXT_PT_FILTER: Record<PtFilterOption, PtFilterOption> = {
  all: 'pt',
  pt: 'no-pt',
  'no-pt': 'all',
}

function renderPtFilterButtonContent(filter: PtFilterOption) {
  if (filter === 'pt') {
    return (
      <>
        <Users size={12} /> Có PT
      </>
    )
  }
  if (filter === 'no-pt') {
    return (
      <>
        <UserX size={12} /> Không PT
      </>
    )
  }
  return (
    <>
      <ArrowUpDown size={12} /> Lọc PT
    </>
  )
}

export function AvailablePackagesModal({
  open,
  onClose,
}: Readonly<AvailablePackagesModalProps>) {
  const { t } = useTranslation('member')
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [ptFilter, setPtFilter] = useState<PtFilterOption>('all')
  const [sortAsc, setSortAsc] = useState(true)

  useEffect(() => {
    if (!open || packages.length > 0) return

    setLoading(true)
    packageService
      .list({ status: 'active' })
      .then(({ data }) => {
        setPackages(data)
      })
      .catch(() => {
        /* silent */
      })
      .finally(() => {
        setLoading(false)
      })
  }, [open, packages.length])

  const filteredPackages = useMemo(() => {
    return packages
      .filter((p) => {
        if (search && !p.name.toLowerCase().includes(search.toLowerCase())) {
          return false
        }
        if (ptFilter === 'pt' && !p.includesPt) return false
        if (ptFilter === 'no-pt' && p.includesPt) return false
        return true
      })
      .sort((a, b) =>
        sortAsc ? a.name.localeCompare(b.name, 'vi') : b.name.localeCompare(a.name, 'vi')
      )
  }, [packages, search, ptFilter, sortAsc])

  function renderListContent() {
    if (loading) {
      return (
        <Flex justify="center" className="py-10">
          <Spinner size={20} className="text-action-accent" />
        </Flex>
      )
    }

    if (filteredPackages.length === 0) {
      return (
        <p className="py-8 text-center text-sm text-fg-secondary">
          {t('subscription.current.packageModal.notFound')}
        </p>
      )
    }

    return (
      <Box className="space-y-3">
        {filteredPackages.map((p) => {
          const bens = parsePackageBenefits(p.benefits)
          return (
            <Card key={p.packageId} variant="compact">
              <Flex align="start" justify="between" gap={3}>
                <Box className="min-w-0 flex-1">
                  <Flex align="center" gap={2}>
                    <h3 className="break-words font-bold text-fg-primary">{p.name}</h3>
                    {p.includesPt && (
                      <Badge tone="accent" size="sm">
                        {t('subscription.current.packageDetail.withPt')}
                      </Badge>
                    )}
                  </Flex>
                  <Flex align="center" gap={3} className="mt-1 text-xs text-fg-secondary">
                    <Text size="xs" tone="muted">{t('subscription.current.packageDetail.days', { count: p.durationDays })}</Text>
                    <Text size="xs" weight="semibold" tone="accent">
                      {formatVnd(p.price)}
                    </Text>
                  </Flex>
                </Box>
              </Flex>
              {bens.length > 0 && (
                <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {bens.map((b) => (
                    <li
                      key={`ben-${p.packageId}-${b}`}
                      className="flex items-start gap-2 text-xs text-fg-secondary"
                    >
                      <Check
                        size={11}
                        className="mt-0.5 shrink-0 text-action-accent"
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )
        })}
      </Box>
    )
  }

  return (
    <Modal
      open={open}
      title={t('subscription.current.packageModal.title')}
      onClose={onClose}
      size="lg"
    >
      <Box className="space-y-4">
        {/* Search + PT toggle */}
        <SearchToolbar
          variant="plain"
          layout="row"
          placeholder={t('subscription.current.packageModal.searchPlaceholder')}
          value={search}
          onChange={setSearch}
          filters={
            <Button
              type="button"
              variant={ptFilter === 'pt' ? 'primary' : 'outline-white'}
              size="compact"
              onClick={() => setPtFilter((f) => NEXT_PT_FILTER[f])}
            >
              {renderPtFilterButtonContent(ptFilter)}
            </Button>
          }
        />

        {/* Sort row */}
        <Flex align="center" gap={2}>
          <Text size="xs" tone="neutral">{t('subscription.current.packageModal.sortLabel')}</Text>
          <Button
            variant="outline-white"
            size="compact"
            onClick={() => setSortAsc((v) => !v)}
          >
            <ArrowUpDown size={11} />
            {sortAsc
              ? t('subscription.current.packageModal.sortAZ')
              : t('subscription.current.packageModal.sortZA')}
          </Button>
        </Flex>

        {/* List */}
        <Box as="section" className="max-h-[50vh] overflow-y-auto space-y-3 pr-1">
          {renderListContent()}
        </Box>
      </Box>
    </Modal>
  )
}
