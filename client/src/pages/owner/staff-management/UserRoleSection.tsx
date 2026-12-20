import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { STAFF_POSITION_TONE, USER_STATUS_TONE } from '@/lib/owner-constants'
import type { StaffProfile } from '@/types/staff'
import { Button } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

interface UserRoleSectionProps {
  staff: StaffProfile
  canTerminate: boolean
  onRequestTerminate: () => void
}

export function UserRoleSection({
  staff,
  canTerminate,
  onRequestTerminate,
}: UserRoleSectionProps) {
  const { t } = useTranslation('owner')

  const positionLabel: Record<string, string> = {
    staff: t('staffManagement.detail.positions.staff'),
    trainer: t('staffManagement.detail.positions.trainer'),
    pt: t('staffManagement.detail.positions.pt'),
    owner: t('staffManagement.detail.positions.owner'),
  }
  const userStatusLabel: Record<string, string> = {
    active: t('usersOverview.userStatus.active'),
    pending_verification: t('usersOverview.userStatus.pendingVerification'),
    locked: t('usersOverview.userStatus.locked'),
    deleted: t('usersOverview.userStatus.deleted'),
  }

  const initials = staff.fullName
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(-2)
    .join('')
    .toUpperCase()

  return (
    <aside className="space-y-5">
      <Card variant="compact">
        <Flex
          align="center"
          justify="center"
          className="mb-4 h-14 w-14 rounded-full border border-brand-secondary/30 bg-brand-secondary/10"
        >
          <Text className="font-heading font-bold text-2xl text-brand-secondary">{initials}</Text>
        </Flex>
        <h3 className="text-lg font-bold text-content-primary">{staff.fullName}</h3>
        <p className="text-sm text-content-secondary">{staff.email}</p>
        {staff.phone && <p className="text-sm text-content-muted">{staff.phone}</p>}
        <Flex wrap="wrap" gap={2} className="mt-3">
          <Badge tone={STAFF_POSITION_TONE[staff.position] ?? 'neutral'}>
            {positionLabel[staff.position] ?? staff.position}
          </Badge>
          <Badge tone={USER_STATUS_TONE[staff.status] ?? 'neutral'}>
            {userStatusLabel[staff.status] ?? staff.status}
          </Badge>
        </Flex>
      </Card>

      {canTerminate && (
        <Card variant="compact">
          <h3 className="mb-3 text-sm font-semibold text-content-primary">
            {t('staffManagement.detail.actions')}
          </h3>
          <Button variant="danger" className="w-full" onClick={onRequestTerminate}>
            <X size={16} /> {t('staffManagement.detail.terminate')}
          </Button>
        </Card>
      )}
    </aside>
  )
}
