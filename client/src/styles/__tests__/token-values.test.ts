import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  ROGYM_THEME_TOKENS,
  TOKEN_COLOR_CSS_VARS,
  TOKEN_COLORS,
  getTokenColor,
  type TokenColorKey,
} from '../token-values'

describe('token-values.ts — Single Source of Truth & Drift Prevention', () => {
  it('exports valid 6-digit or 8-digit HEX codes for all color tokens', () => {
    const hexRegex = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
    for (const [key, value] of Object.entries(TOKEN_COLORS)) {
      expect(value, `Key "${key}" must be a valid 6 or 8-digit hex`).toMatch(hexRegex)
    }
  })

  it('guarantees bidirectional synchronization with tokens.css', () => {
    const tokensCssPath = path.resolve(__dirname, '../tokens.css')
    const cssContent = fs.readFileSync(tokensCssPath, 'utf-8')

    // Regex to match all --rogym-* color declarations with hex values: --rogym-[name]: #hex;
    const cssColorVarRegex = /--(rogym-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6,8})\s*;/g
    const cssColors: Record<string, string> = {}

    let match: RegExpExecArray | null
    while ((match = cssColorVarRegex.exec(cssContent)) !== null) {
      cssColors[`--${match[1]}`] = match[2].toLowerCase()
    }

    // 1. Direction 1: Every CSS color variable must be mapped in TOKEN_COLOR_CSS_VARS and match TOKEN_COLORS
    const mappedCssVars = new Set(Object.values(TOKEN_COLOR_CSS_VARS))
    for (const [cssVar, hexValue] of Object.entries(cssColors)) {
      expect(
        mappedCssVars.has(cssVar),
        `CSS color variable "${cssVar}" in tokens.css is missing from TOKEN_COLOR_CSS_VARS`
      ).toBe(true)

      // Find the corresponding key
      const tokenKey = (Object.keys(TOKEN_COLOR_CSS_VARS) as TokenColorKey[]).find(
        (k) => TOKEN_COLOR_CSS_VARS[k] === cssVar
      )
      expect(tokenKey, `Key corresponding to "${cssVar}" must exist`).toBeDefined()
      if (tokenKey) {
        expect(
          TOKEN_COLORS[tokenKey].toLowerCase(),
          `Hex value for "${tokenKey}" in TOKEN_COLORS must match "${cssVar}" in tokens.css`
        ).toBe(hexValue)
      }
    }

    // 2. Direction 2: Every key in TOKEN_COLORS must map to a variable in tokens.css
    for (const key of Object.keys(TOKEN_COLORS) as TokenColorKey[]) {
      const cssVar = TOKEN_COLOR_CSS_VARS[key]
      expect(cssVar, `Key "${key}" must have a CSS variable mapping`).toBeDefined()
      expect(
        cssColors[cssVar],
        `CSS variable "${cssVar}" mapped from "${key}" must exist in tokens.css`
      ).toBeDefined()
      expect(
        TOKEN_COLORS[key].toLowerCase(),
        `Value for "${key}" in TOKEN_COLORS must match tokens.css`
      ).toBe(cssColors[cssVar])
    }
  })

  it('getTokenColor returns the exact value of the token key', () => {
    for (const key of Object.keys(TOKEN_COLORS) as TokenColorKey[]) {
      expect(getTokenColor(key)).toBe(TOKEN_COLORS[key])
    }
  })

  it('ROGYM_THEME_TOKENS is identical to TOKEN_COLORS alias', () => {
    expect(ROGYM_THEME_TOKENS).toBe(TOKEN_COLORS)
  })
})
