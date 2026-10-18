import { useRef, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Settings } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { useSubscriptionStore } from '../../stores/subscriptionStore'
import { useChatStore } from '../../stores/chat.store'
import roGymLogo from '@/assets/rogym_logo.svg'
import { SidebarNav } from './sidebar/SidebarNav'
import { SidebarItem } from './sidebar/SidebarItem'
import { SidebarSection } from './sidebar/SidebarSection'
import { resolveNavSections } from './sidebar/sidebar.config'
import type { SidebarProps } from './sidebar/sidebar.types'

export default function Sidebar({
  isMobileOpen = false,
  onCloseMobile,
}: Readonly<SidebarProps>) {
  const [expanded, setExpanded] = useState(false)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    onCloseMobile?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const hasActiveSub = useSubscriptionStore((s) => s.hasActiveSub)
  const clearSubscription = useSubscriptionStore((s) => s.clear)
  const unreadTotal = useChatStore((s) => s.unreadTotal)
  const { t: tMember } = useTranslation('member')
  const { t: tTrainer } = useTranslation('trainer')
  const { t: tStaff } = useTranslation('staff')
  const { t: tOwner } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const { t: tChat } = useTranslation('chat')

  useEffect(() => {
    if (!isAuthenticated) clearSubscription()
  }, [isAuthenticated, clearSubscription])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [])

  function handleMouseEnter() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setExpanded(true)
  }

  function handleMouseLeave() {
    closeTimerRef.current = setTimeout(() => setExpanded(false), 1000)
  }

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
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`rogym-sidebar ${expanded ? 'is-expanded' : ''} ${isMobileOpen ? 'is-mobile-open' : ''}`}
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
              onClick={() => navigate('/owner')}
              title={!expanded ? tOwner('nav.modeBack') : undefined}
              className="rogym-sidebar__mode-button w-full flex items-center rounded-xl border border-line-accent-subtle text-xs font-medium text-action-accent"
            >
              <ArrowLeft size={14} className="shrink-0" />
              <span className="rogym-sidebar__mode-label">{tOwner('nav.modeBack')}</span>
            </button>
          ) : (
            <button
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
    </aside>
  )
}

Sidebar.Nav = SidebarNav
Sidebar.Item = SidebarItem
Sidebar.Section = SidebarSection
export type { SidebarProps } from './sidebar/sidebar.types'
