import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUpDown, Check, Users, UserX } from 'lucide-react'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { SearchToolbar } from '@/components/ui/forms'
import { Modal } from '@/components/ui/overlay'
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
      <span className="flex items-center gap-1">
        <Users size={12} /> Có PT
      </span>
    )
  }
  if (filter === 'no-pt') {
    return (
      <span className="flex items-center gap-1">
        <UserX size={12} /> Không PT
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1">
      <ArrowUpDown size={12} /> Lọc PT
    </span>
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
        <div className="flex justify-center py-10">
          <Spinner size={20} className="text-action-accent" />
        </div>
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
      <div className="space-y-3">
        {filteredPackages.map((p) => {
          const bens = parsePackageBenefits(p.benefits)
          return (
            <Card key={p.packageId} variant="compact">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="break-words font-bold text-fg-primary">{p.name}</h3>
                    {p.includesPt && (
                      <Badge tone="accent" size="sm">
                        {t('subscription.current.packageDetail.withPt')}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-fg-secondary">
                    <span>{t('subscription.current.packageDetail.days', { count: p.durationDays })}</span>
                    <span className="font-semibold text-action-accent">
                      {formatVnd(p.price)}
                    </span>
                  </div>
                </div>
              </div>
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
      </div>
    )
  }

  return (
    <Modal
      open={open}
      title={t('subscription.current.packageModal.title')}
      onClose={onClose}
      size="lg"
    >
      <div className="space-y-4">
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
        <div className="flex items-center gap-2">
          <span className="text-xs text-fg-muted">{t('subscription.current.packageModal.sortLabel')}</span>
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
        </div>

        {/* List */}
        <div className="max-h-[50vh] overflow-y-auto space-y-3 pr-1">
          {renderListContent()}
        </div>
      </div>
    </Modal>
  )
}
