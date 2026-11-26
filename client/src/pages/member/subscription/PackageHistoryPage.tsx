import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import subscriptionService from '@/services/subscription.service'
import type { Subscription } from '@/types/subscription'
import paymentService from '@/services/payment.service'
import type { Payment } from '@/types/payment'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Box, Page, PageHeader } from '@/components/ui/layout'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/navigation'
import { PackageHistorySubList } from './package-history/PackageHistorySubList'
import { PackageHistoryPaymentList } from './package-history/PackageHistoryPaymentList'

const PAGE_SIZE = 5

export default function PackageHistoryPage() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const memberId = user?.memberId ? String(user.memberId) : ''

  const [activeTab, setActiveTab] = useState<'subscriptions' | 'payments'>('subscriptions')

  // Subscriptions state
  const [subs, setSubs] = useState<Subscription[]>([])
  const [loadingSubs, setLoadingSubs] = useState(true)
  const [subPage, setSubPage] = useState(1)

  // Payments state
  const [payments, setPayments] = useState<Payment[]>([])
  const [loadingPays, setLoadingPays] = useState(true)
  const [methodFilter, setMethodFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (!memberId) return

    setLoadingSubs(true)
    subscriptionService
      .getByMember(memberId)
      .then((res) => {
        const sorted = (res ?? []).slice().sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        setSubs(sorted)
      })
      .catch(() => setSubs([]))
      .finally(() => setLoadingSubs(false))

    setLoadingPays(true)
    paymentService
      .listByMember({ memberId })
      .then((res) => setPayments(res ?? []))
      .catch(() => setPayments([]))
      .finally(() => setLoadingPays(false))
  }, [memberId])

  // Filtered & sorted payments
  const filteredPayments = payments
    .filter((p) => methodFilter === 'all' || p.method === methodFilter)
    .filter((p) => statusFilter === 'all' || p.status === statusFilter)
    .sort((a, b) => {
      const ta = new Date(a.paidAt).getTime()
      const tb = new Date(b.paidAt).getTime()
      return sortDir === 'desc' ? tb - ta : ta - tb
    })

  // Pagination for subscriptions
  const totalSubPages = Math.max(1, Math.ceil(subs.length / PAGE_SIZE))
  const pagedSubs = subs.slice((subPage - 1) * PAGE_SIZE, subPage * PAGE_SIZE)

  // Pagination for payments
  const totalPayPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE))
  const pagedPayments = filteredPayments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <Page>
      <PageHeader
        eyebrow={t('subscription.history.eyebrow')}
        title={t('subscription.history.title')}
        description={t('subscription.history.description')}
        actions={
          <Button
            variant="outline-white"
            size="sm"
            onClick={() => navigate('/member/subscription/current')}
          >
            {t('subscription.history.backToCurrent')}
          </Button>
        }
      />

      <Box as="nav" className="mb-6">
        <Tabs
          value={activeTab}
          onValueChange={(tab) => setActiveTab(tab as 'subscriptions' | 'payments')}
        >
          <TabsList>
            <TabsTrigger value="subscriptions">
              {t('subscription.history.tabSubscriptions')}
            </TabsTrigger>
            <TabsTrigger value="payments">
              {t('subscription.history.tabPayments')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Box>

      {/* Subscriptions tab */}
      {activeTab === 'subscriptions' && (
        <PackageHistorySubList
          loading={loadingSubs}
          subs={subs}
          pagedSubs={pagedSubs}
          page={subPage}
          totalPages={totalSubPages}
          onPageChange={setSubPage}
        />
      )}

      {/* Payments tab */}
      {activeTab === 'payments' && (
        <PackageHistoryPaymentList
          loading={loadingPays}
          filteredPayments={filteredPayments}
          pagedPayments={pagedPayments}
          methodFilter={methodFilter}
          statusFilter={statusFilter}
          sortDir={sortDir}
          page={page}
          totalPages={totalPayPages}
          onMethodFilterChange={(v) => {
            setMethodFilter(v)
            setPage(1)
          }}
          onStatusFilterChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
          onToggleSort={() => {
            setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))
            setPage(1)
          }}
          onPageChange={setPage}
        />
      )}
    </Page>
  )
}
