import type { ReactNode } from 'react'

export interface BottomNavItem {
  to?: string
  onClick?: () => void
  icon: ReactNode
  label: string
  end?: boolean
  variant?: 'center'
  disabled?: boolean
  className?: string
}

export interface BottomNavProps {
  className?: string
}
