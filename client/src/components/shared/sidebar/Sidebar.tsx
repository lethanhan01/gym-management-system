import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useActiveSubscription } from '@/hooks/queries/useSubscriptionQueries'
import { useChatStore } from '@/stores/chat.store'
import { cn } from '@/utils/cn'
import roGymLogo from '@/assets/rogym_logo.svg'
import { SidebarNav } from './SidebarNav'
import { SidebarItem } from './SidebarItem'
import { SidebarSection } from './SidebarSection'
import { resolveNavSections } from './sidebar.config'
import type { SidebarProps } from './sidebar.types'

export function Sidebar({
  isExpanded = true,
  onToggleExpand,
  isMobileOpen = false,
  onCloseMobile,
  className,
}: Readonly<SidebarProps>) {
  const user = useAuthStore((state) => state.user)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    onCloseMobile?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (!isMobileOpen || !onCloseMobile) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen, onCloseMobile])

  const { hasActiveSub } = useActiveSubscription()
  const unreadTotal = useChatStore((s) => s.unreadTotal)
  const { t: tMember } = useTranslation('member')
  const { t: tTrainer } = useTranslation('trainer')
  const { t: tStaff } = useTranslation('staff')
  const { t: tOwner } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const { t: tChat } = useTranslation('chat')

  const expanded = isExpanded || isMobileOpen
  const role = user?.roles[0]
  const isOwnerInStaffMode = role === 'owner' && pathname.startsWith('/staff')

  const navSections = resolveNavSections({
    role,
    isOwnerInStaffMode,
    params: {
      hasActiveSub,
      unreadTotal,
      tMember,
      tTrainer,
      tStaff,
      tOwner,
      tCommon,
      tChat,
    },
  })

  return (
    <aside
      className={cn(
        'rogym-sidebar',
        isExpanded && 'is-expanded',
        isMobileOpen && 'is-mobile-open',
        className
      )}
    >
      {/* Logo */}
      <div className="rogym-sidebar__logo flex items-center">
        <img src={roGymLogo} alt="ROGYM" className="h-10 w-10 shrink-0 object-contain" />
        <span className="rogym-sidebar__brand">ROGYM</span>
      </div>

      {/* Owner mode switch */}
      {role === 'owner' && (
        <div className="shrink-0 px-2 pt-1">
          {isOwnerInStaffMode ? (
            <button
              type="button"
              onClick={() => navigate('/owner')}
              title={!expanded ? tOwner('nav.modeBack') : undefined}
              className="rogym-sidebar__mode-button w-full flex items-center rounded-xl border border-line-accent-subtle text-xs font-medium text-action-accent"
            >
              <ArrowLeft size={14} className="shrink-0" />
              <span className="rogym-sidebar__mode-label">{tOwner('nav.modeBack')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/staff')}
              title={!expanded ? tOwner('nav.modeOperation') : undefined}
              className="rogym-sidebar__mode-button w-full flex items-center rounded-xl border border-line-subtle text-xs font-medium text-fg-secondary"
            >
              <Settings size={14} className="shrink-0" />
              <span className="rogym-sidebar__mode-label">{tOwner('nav.modeOperation')}</span>
            </button>
          )}
        </div>
      )}

      {/* Nav */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-3">
        <SidebarNav sections={navSections} expanded={expanded} />
      </div>

      {/* Desktop collapse / expand toggle */}
      {onToggleExpand && (
        <div className="hidden shrink-0 border-t border-line-subtle p-2 md:block">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            aria-label={
              isExpanded ? tCommon('nav.collapseSidebar') : tCommon('nav.expandSidebar')
            }
            title={!isExpanded ? tCommon('nav.expandSidebar') : undefined}
            className="rogym-sidebar__mode-button flex w-full items-center rounded-xl border border-line-subtle text-xs font-medium text-fg-secondary hover:text-fg-primary"
          >
            {isExpanded ? (
              <PanelLeftClose size={16} className="shrink-0" aria-hidden="true" />
            ) : (
              <PanelLeftOpen size={16} className="shrink-0" aria-hidden="true" />
            )}
            <span className="rogym-sidebar__mode-label">
              {tCommon('nav.collapseSidebar')}
            </span>
          </button>
        </div>
      )}
    </aside>
  )
}

Sidebar.Nav = SidebarNav
Sidebar.Item = SidebarItem
Sidebar.Section = SidebarSection
export type { SidebarProps } from './sidebar.types'
