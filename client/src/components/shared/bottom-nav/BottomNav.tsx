import { useBottomNavItems } from './bottom-nav.config'
import { BottomNavItemRenderer } from './BottomNavItem'
import type { BottomNavProps } from './bottom-nav.types'
import { cn } from '@/utils/cn'

export function BottomNav({ className }: Readonly<BottomNavProps> = {}) {
  const { items, effectiveRole } = useBottomNavItems()
  if (!items.length) return null
  const isMemberNav = effectiveRole === 'member'

  return (
    <nav
      className={cn(
        `rogym-bottom-nav${isMemberNav ? ' rogym-bottom-nav--member' : ''}`,
        className
      )}
      aria-label="Điều hướng chính"
    >
      {items.map((item, index) => (
        <BottomNavItemRenderer key={item.to ?? `action-${index}`} item={item} index={index} />
      ))}
    </nav>
  )
}

export type { BottomNavItem, BottomNavProps } from './bottom-nav.types'
