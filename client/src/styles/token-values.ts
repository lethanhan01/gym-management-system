/**
 * token-values.ts — Nguồn chân lý giá trị màu CSS variables cho JS consumers (Recharts, Canvas).
 *
 * ⚠️ KEEP IN SYNC WITH tokens.css
 * File này cung cấp mã màu hex cho ngữ cảnh JavaScript mà không thể dùng CSS class.
 */

export const TOKEN_COLORS = {
  // Brand
  green: '#06c384', // --rogym-green
  greenHover: '#08d891', // --rogym-green-hover
  teal: '#42e09e', // --rogym-teal
  greenDark: '#00492f', // --rogym-green-dark
  greenDeeper: '#003d28', // --rogym-green-deeper

  // Soft tints
  greenSoft: '#06c38414', // --rogym-green-soft
  greenSoftBorder: '#06c38438', // --rogym-green-soft-border
  tealSoft: '#42e09e1f', // --rogym-teal-soft
  amberSoft: '#f59e0b14', // --rogym-amber-soft
  amberSoftBorder: '#f59e0b38', // --rogym-amber-soft-border

  // Backgrounds
  bgBase: '#080e0b', // --rogym-bg-base
  bgDeep: '#030907', // --rogym-bg-deep
  bgDeepAlt: '#040d08', // --rogym-bg-deep-alt
  bgCard: '#0f1c16', // --rogym-bg-card
  bgCardHover: '#132218', // --rogym-bg-card-hover
  bgCardDarker: '#0b1610', // --rogym-bg-card-darker
  bgElevated: '#1a2520', // --rogym-bg-elevated
  bgElevatedGreen: '#1a3326', // --rogym-bg-elevated-green
  bgLight: '#ffffff', // --rogym-bg-light
  bgGlass: '#0c1611d1', // --rogym-bg-glass

  // Text
  textPrimary: '#ffffff', // --rogym-text-primary
  textSecondary: '#bbcabf', // --rogym-text-secondary
  textMuted: '#8ab89c', // --rogym-text-muted
  textDim: '#ffffff73', // --rogym-text-dim
  textFaint: '#ffffff40', // --rogym-text-faint
  textOnLight: '#0a0f0e', // --rogym-text-on-light
  textOnLightMuted: '#00000080', // --rogym-text-on-light-muted
  error: '#ff6b6b', // --rogym-error

  // Borders
  borderSubtle: '#ffffff12', // --rogym-border-subtle
  borderSection: '#ffffff0a', // --rogym-border-section
  borderWhiteDim: '#ffffff1a', // --rogym-border-white-dim
  borderWhiteButton: '#ffffff73', // --rogym-border-white-button
  borderWhiteHover: '#ffffff', // --rogym-border-white-hover
  borderTealDim: '#42e09e1a', // --rogym-border-teal-dim
  borderTealHover: '#42e09e66', // --rogym-border-teal-hover
} as const

export const ROGYM_THEME_TOKENS = TOKEN_COLORS
export type TokenColorKey = keyof typeof TOKEN_COLORS

/**
 * Ánh xạ 1:1 giữa key trong TOKEN_COLORS và tên CSS variable trong tokens.css
 */
export const TOKEN_COLOR_CSS_VARS: Record<TokenColorKey, string> = {
  green: '--rogym-green',
  greenHover: '--rogym-green-hover',
  teal: '--rogym-teal',
  greenDark: '--rogym-green-dark',
  greenDeeper: '--rogym-green-deeper',
  greenSoft: '--rogym-green-soft',
  greenSoftBorder: '--rogym-green-soft-border',
  tealSoft: '--rogym-teal-soft',
  amberSoft: '--rogym-amber-soft',
  amberSoftBorder: '--rogym-amber-soft-border',
  bgBase: '--rogym-bg-base',
  bgDeep: '--rogym-bg-deep',
  bgDeepAlt: '--rogym-bg-deep-alt',
  bgCard: '--rogym-bg-card',
  bgCardHover: '--rogym-bg-card-hover',
  bgCardDarker: '--rogym-bg-card-darker',
  bgElevated: '--rogym-bg-elevated',
  bgElevatedGreen: '--rogym-bg-elevated-green',
  bgLight: '--rogym-bg-light',
  bgGlass: '--rogym-bg-glass',
  textPrimary: '--rogym-text-primary',
  textSecondary: '--rogym-text-secondary',
  textMuted: '--rogym-text-muted',
  textDim: '--rogym-text-dim',
  textFaint: '--rogym-text-faint',
  textOnLight: '--rogym-text-on-light',
  textOnLightMuted: '--rogym-text-on-light-muted',
  error: '--rogym-error',
  borderSubtle: '--rogym-border-subtle',
  borderSection: '--rogym-border-section',
  borderWhiteDim: '--rogym-border-white-dim',
  borderWhiteButton: '--rogym-border-white-button',
  borderWhiteHover: '--rogym-border-white-hover',
  borderTealDim: '--rogym-border-teal-dim',
  borderTealHover: '--rogym-border-teal-hover',
}

/**
 * Trích xuất màu hex theo key một cách type-safe
 */
export function getTokenColor(key: TokenColorKey): string {
  return TOKEN_COLORS[key]
}
