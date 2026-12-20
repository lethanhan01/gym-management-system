import { NavLink } from 'react-router-dom'
import type { BottomNavItem } from './bottom-nav.types'

export interface BottomNavItemProps {
  item: BottomNavItem
  index: number
}

export function BottomNavItemRenderer({ item, index }: Readonly<BottomNavItemProps>) {
  const itemKey = item.to ?? `action-${index}`
  const centerClass = item.variant === 'center' ? ' rogym-bottom-nav__item--center' : ''
  const customClass = item.className ? ` ${item.className}` : ''

  if (item.onClick || item.disabled) {
    return (
      <button
        key={itemKey}
        type="button"
        data-no-sweep
        onClick={item.onClick}
        disabled={item.disabled}
        aria-label={item.label}
        className={`rogym-bottom-nav__item${centerClass} is-active bg-transparent border-0 cursor-pointer p-0 text-inherit font-inherit disabled:opacity-60 disabled:cursor-not-allowed${customClass}`}
      >
        {item.icon}
        <span className="rogym-bottom-nav__label">{item.label}</span>
      </button>
    )
  }

  return (
    <NavLink
      key={itemKey}
      to={item.to!}
      end={item.end}
      className={({ isActive }) =>
        `rogym-bottom-nav__item${centerClass}${isActive ? ' is-active' : ''}${customClass}`
      }
    >
      {item.icon}
      <span className="rogym-bottom-nav__label">{item.label}</span>
    </NavLink>
  )
}
