import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import postcss, { type Rule } from 'postcss'

const stylesDir = path.resolve(__dirname, '..')
const resetCssPath = path.join(stylesDir, 'reset.css')
const globalsCssPath = path.join(stylesDir, 'globals.css')
const primitiveCssPath = path.join(stylesDir, 'tokens', 'primitive.css')
const semanticCssPath = path.join(stylesDir, 'tokens', 'semantic.css')

function getDeclMap(rule: Rule): Record<string, string> {
  const decls: Record<string, string> = {}
  rule.walkDecls((decl) => {
    decls[decl.prop] = decl.value.replace(/\s+/g, ' ').trim()
  })
  return decls
}

function splitSelectors(selector: string): string[] {
  return selector
    .split(',')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

describe('Phase 3 Contract: Input Highlight Reset & Light Accent-Soft Token', () => {
  const resetRoot = postcss.parse(fs.readFileSync(resetCssPath, 'utf-8'))
  const globalsRoot = postcss.parse(fs.readFileSync(globalsCssPath, 'utf-8'))
  const primitiveRoot = postcss.parse(fs.readFileSync(primitiveCssPath, 'utf-8'))
  const semanticRoot = postcss.parse(fs.readFileSync(semanticCssPath, 'utf-8'))

  it('sets --tw-ring-offset-color to var(--color-surface-base) on universal selector in reset.css', () => {
    let matchedDecls: Record<string, string> | null = null

    resetRoot.walkRules((rule) => {
      const sels = splitSelectors(rule.selector)
      if (sels.includes('*') && sels.includes('*::before') && sels.includes('*::after')) {
        matchedDecls = getDeclMap(rule)
      }
    })

    expect(matchedDecls).not.toBeNull()
    expect(matchedDecls?.['--tw-ring-offset-color']).toBe('var(--color-surface-base)')
  })

  it('never mixes :-webkit-autofill and :autofill in the same CSS rule (Safari / LINE LIFF WKWebView safety)', () => {
    const mixedSelectors: string[] = []

    resetRoot.walkRules((rule) => {
      const hasWebkit = rule.selector.includes(':-webkit-autofill')
      const hasStandard = /(?<!-webkit):autofill\b/.test(rule.selector)
      if (hasWebkit && hasStandard) {
        mixedSelectors.push(rule.selector)
      }
    })

    expect(mixedSelectors).toEqual([])
  })

  it('defines separated :-webkit-autofill and :autofill base rules with inset shadow and ring-shadow composition', () => {
    const webkitExpected = [
      'input:-webkit-autofill',
      'input:-webkit-autofill:hover',
      'input:-webkit-autofill:focus',
      'input:-webkit-autofill:active',
      'textarea:-webkit-autofill',
      'textarea:-webkit-autofill:hover',
      'textarea:-webkit-autofill:focus',
      'select:-webkit-autofill',
      'select:-webkit-autofill:hover',
      'select:-webkit-autofill:focus',
    ]
    const standardExpected = ['input:autofill', 'textarea:autofill', 'select:autofill']

    let webkitDecls: Record<string, string> | null = null
    let standardDecls: Record<string, string> | null = null

    resetRoot.walkRules((rule) => {
      const sels = splitSelectors(rule.selector)
      if (webkitExpected.every((s) => sels.includes(s))) {
        webkitDecls = getDeclMap(rule)
      }
      if (standardExpected.every((s) => sels.includes(s))) {
        standardDecls = getDeclMap(rule)
      }
    })

    for (const [label, decls] of [
      [':-webkit-autofill', webkitDecls],
      [':autofill', standardDecls],
    ] as const) {
      expect(decls, `Missing base autofill rule for ${label}`).not.toBeNull()
      expect(decls?.['--tw-inset-shadow']).toContain(
        'var(--input-autofill-bg, var(--color-surface-card))'
      )
      expect(decls?.['--tw-inset-shadow']).toContain('inset')
      expect(decls?.['box-shadow']).toContain('var(--tw-inset-shadow)')
      expect(decls?.['box-shadow']).toContain('var(--tw-ring-shadow,')
      expect(decls?.['-webkit-text-fill-color']).toBe('var(--color-fg-primary)')
      expect(decls?.['caret-color']).toBe('var(--color-fg-primary)')
      expect(decls?.['filter']).toBe('none')
    }
  })

  it('defines separated aria-invalid and disabled autofill rules in reset.css', () => {
    const invalidWebkit = [
      'input[aria-invalid="true"]:-webkit-autofill',
      'textarea[aria-invalid="true"]:-webkit-autofill',
      'select[aria-invalid="true"]:-webkit-autofill',
    ]
    const invalidStandard = [
      'input[aria-invalid="true"]:autofill',
      'textarea[aria-invalid="true"]:autofill',
      'select[aria-invalid="true"]:autofill',
    ]
    const disabledWebkit = [
      'input:disabled:not([aria-busy="true"]):-webkit-autofill',
      'textarea:disabled:-webkit-autofill',
      'select:disabled:-webkit-autofill',
    ]
    const disabledStandard = [
      'input:disabled:not([aria-busy="true"]):autofill',
      'textarea:disabled:autofill',
      'select:disabled:autofill',
    ]

    let invalidWebkitDecls: Record<string, string> | null = null
    let invalidStandardDecls: Record<string, string> | null = null
    let disabledWebkitDecls: Record<string, string> | null = null
    let disabledStandardDecls: Record<string, string> | null = null

    resetRoot.walkRules((rule) => {
      const sels = splitSelectors(rule.selector)
      if (invalidWebkit.every((s) => sels.includes(s))) invalidWebkitDecls = getDeclMap(rule)
      if (invalidStandard.every((s) => sels.includes(s))) invalidStandardDecls = getDeclMap(rule)
      if (disabledWebkit.every((s) => sels.includes(s))) disabledWebkitDecls = getDeclMap(rule)
      if (disabledStandard.every((s) => sels.includes(s))) disabledStandardDecls = getDeclMap(rule)
    })

    for (const decls of [invalidWebkitDecls, invalidStandardDecls]) {
      expect(decls).not.toBeNull()
      expect(decls?.['-webkit-text-fill-color']).toBe('var(--color-status-danger-fg)')
      expect(decls?.['caret-color']).toBe('var(--color-status-danger-fg)')
    }

    for (const decls of [disabledWebkitDecls, disabledStandardDecls]) {
      expect(decls).not.toBeNull()
      expect(decls?.['--input-autofill-bg']).toBe('var(--color-surface-sunken)')
    }
  })

  it('hides native Edge reveal/clear and WebKit search cancel controls in reset.css', () => {
    let msControlDecls: Record<string, string> | null = null
    let searchControlDecls: Record<string, string> | null = null

    resetRoot.walkRules((rule) => {
      const sels = splitSelectors(rule.selector)
      if (sels.includes('input::-ms-reveal') && sels.includes('input::-ms-clear')) {
        msControlDecls = getDeclMap(rule)
      }
      if (
        sels.includes('input[type="search"]::-webkit-search-cancel-button') &&
        sels.includes('input[type="search"]::-webkit-search-decoration')
      ) {
        searchControlDecls = getDeclMap(rule)
      }
    })

    expect(msControlDecls?.['display']).toBe('none')
    expect(searchControlDecls?.['appearance']).toBe('none')
    expect(searchControlDecls?.['-webkit-appearance']).toBe('none')
  })

  it('preserves --tw-inset-shadow on .rogym-input:focus in globals.css', () => {
    let focusDecls: Record<string, string> | null = null

    globalsRoot.walkRules((rule) => {
      const sels = splitSelectors(rule.selector)
      if (sels.includes('.rogym-input:focus') && sels.includes('.rogym-input:focus-visible')) {
        focusDecls = getDeclMap(rule)
      }
    })

    expect(focusDecls).not.toBeNull()
    expect(focusDecls?.['box-shadow']).toContain('var(--tw-inset-shadow,')
  })

  it('maps Light Mode --color-action-accent-soft and --color-accent-soft to --primitive-teal-light-soft', () => {
    let primitiveLightSoft: string | undefined
    primitiveRoot.walkDecls('--primitive-teal-light-soft', (decl) => {
      primitiveLightSoft = decl.value.trim()
    })
    expect(primitiveLightSoft).toBe('#0d94881a')

    let lightActionAccentSoft: string | undefined
    let lightAccentSoft: string | undefined
    semanticRoot.walkRules((rule) => {
      if (rule.selector.includes("data-theme='light'")) {
        const decls = getDeclMap(rule)
        lightActionAccentSoft = decls['--color-action-accent-soft']
        lightAccentSoft = decls['--color-accent-soft']
      }
    })

    expect(lightActionAccentSoft).toBe('var(--primitive-teal-light-soft)')
    expect(lightAccentSoft).toBe('var(--primitive-teal-light-soft)')
  })
})
