import { useTranslation } from 'react-i18next'

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const isVi = i18n.language === 'vi'

  const toggle = () => {
    const next = isVi ? 'ja' : 'vi'
    i18n.changeLanguage(next)
    document.documentElement.lang = next
    localStorage.setItem('gym-locale', next)
  }

  return (
    <button
      type="button"
      data-no-sweep
      onClick={toggle}
      className="inline-flex h-9 items-center justify-center gap-1 px-3 border border-line-default rounded-xl bg-surface-elevated font-body text-xs font-bold tracking-[0.04em] cursor-pointer touch-manipulation transition-colors duration-200 hover:border-line-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-line-focus"
      aria-label={isVi ? 'VI / JA - Switch to Japanese' : 'VI / JA - Switch to Vietnamese'}
    >
      <span className={isVi ? 'text-action-primary' : 'text-fg-muted'}>
        VI
      </span>
      <span className="text-fg-subtle font-normal">/</span>
      <span className={!isVi ? 'text-action-primary' : 'text-fg-muted'}>
        JA
      </span>
    </button>
  )
}
