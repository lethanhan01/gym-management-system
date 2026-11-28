import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { crossTabSync } from '@/lib/cross-tab-sync'

export type Theme = 'dark' | 'light'
export type ResolvedTheme = Theme

/**
 * Chuẩn hóa giá trị theme (bao gồm fallback 'system' cũ trong localStorage về 'dark')
 */
export function resolveTheme(theme: unknown): ResolvedTheme {
  return theme === 'light' ? 'light' : 'dark'
}

/**
 * Áp dụng theme lên thẻ gốc documentElement (data-theme & color-scheme)
 */
export function applyTheme(theme: unknown): ResolvedTheme {
  const resolved = resolveTheme(theme)

  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
  }

  return resolved
}

export interface ThemeState {
  theme: Theme
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      resolvedTheme: 'dark',

      setTheme: (newTheme: Theme) => {
        const resolved = applyTheme(newTheme)
        set({ theme: resolved, resolvedTheme: resolved })
        crossTabSync.broadcast('THEME_CHANGE', resolved)
      },

      toggleTheme: () => {
        const nextTheme: Theme = get().resolvedTheme === 'dark' ? 'light' : 'dark'
        get().setTheme(nextTheme)
      },
    }),
    {
      name: 'rogym-theme',
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const resolved = applyTheme(state.theme)
          state.theme = resolved
          state.resolvedTheme = resolved
        }
      },
    }
  )
)

// Lắng nghe thay đổi theme từ các tab khác (Cross-Tab Synchronization)
if (typeof window !== 'undefined') {
  crossTabSync.subscribe('THEME_CHANGE', (payload) => {
    const incomingTheme = resolveTheme(payload.data)
    if (incomingTheme !== useThemeStore.getState().theme) {
      const resolved = applyTheme(incomingTheme)
      useThemeStore.setState({ theme: resolved, resolvedTheme: resolved })
    }
  })
}

/**
 * Atomic Selector Hooks — Tiện ích truy xuất tối ưu tránh re-render thừa
 */
export const useCurrentTheme = (): Theme => useThemeStore((s) => s.theme)
export const useResolvedTheme = (): ResolvedTheme => useThemeStore((s) => s.resolvedTheme)

/**
 * Hook tiện ích chuẩn dùng trong React components
 */
export function useTheme() {
  const theme = useThemeStore((s) => s.theme)
  const resolvedTheme = useThemeStore((s) => s.resolvedTheme)
  const setTheme = useThemeStore((s) => s.setTheme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
  }
}
