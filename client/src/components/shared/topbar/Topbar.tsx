import { useNavigate, useLocation } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { Button } from '@/components/ui/actions'
import { ThemeToggle } from '@/components/ui/navigation'
import { LanguageSwitcher } from '@/components/ui/typography'
import { NotificationBell } from '@/components/shared/notification/NotificationBell'
import { TopbarAvatarDropdown } from './TopbarAvatarDropdown'
import type { TopbarProps } from './topbar.types'
import { cn } from '@/utils/cn'

export function Topbar({ className }: Readonly<TopbarProps> = {}) {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { t: tMember } = useTranslation('member')

  const role = user?.roles[0]
  const hasActiveSub = useSubscriptionStore((s) => s.hasActiveSub)
  const showSubCta = role === 'member' && hasActiveSub === false && pathname !== '/member/subscription/setup'

  return (
    <header className={cn('fixed top-4 right-5 z-10 flex items-center gap-3', className)}>
      {showSubCta && (
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/member/subscription/setup')}
          leftIcon={<ShoppingBag size={14} />}
          className="hidden sm:inline-flex rounded-full text-xs font-bold"
        >
          {tMember('subscription.setup.title')}
        </Button>
      )}

      <ThemeToggle />
      <LanguageSwitcher />
      <NotificationBell />
      <TopbarAvatarDropdown />
    </header>
  )
}

export type { TopbarProps } from './topbar.types'
