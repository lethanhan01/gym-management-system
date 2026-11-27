import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import postcss from 'postcss'

const srcDir = path.resolve(__dirname, '..', '..')
const stylesDir = path.resolve(__dirname, '..')
const themeCssPath = path.join(stylesDir, 'theme.css')

function walkSourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue
      walkSourceFiles(fullPath, out)
    } else if (
      (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) &&
      !entry.name.includes('.test.') &&
      !entry.name.includes('.spec.')
    ) {
      out.push(fullPath)
    }
  }
  return out
}

function walkCssFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue
      walkCssFiles(fullPath, out)
    } else if (entry.name.endsWith('.css')) {
      out.push(fullPath)
    }
  }
  return out
}

function collectScopeFiles(): string[] {
  const dirs = [
    path.join(srcDir, 'pages', 'member'),
    path.join(srcDir, 'components', 'chat'),
    path.join(srcDir, 'components', 'payment'),
    path.join(srcDir, 'components', 'profile'),
    path.join(srcDir, 'components', 'subscription'),
    path.join(srcDir, 'components', 'workout'),
  ]
  const files = dirs.flatMap((dir) => walkSourceFiles(dir))
  files.push(path.join(srcDir, 'pages', 'auth', 'LoginPage.tsx'))
  return files
}

function collectExposedThemeColors(): Set<string> {
  const themeRoot = postcss.parse(fs.readFileSync(themeCssPath, 'utf-8'))
  const exposed = new Set<string>()
  themeRoot.walkAtRules('theme', (atRule) => {
    if (!atRule.params.includes('inline')) return
    atRule.walkDecls((decl) => {
      if (decl.prop.startsWith('--color-')) {
        exposed.add(decl.prop.slice('--color-'.length))
      }
    })
  })
  return exposed
}

function collectDefinedCssVariables(): Set<string> {
  const vars = new Set<string>()
  for (const cssFile of walkCssFiles(stylesDir)) {
    const root = postcss.parse(fs.readFileSync(cssFile, 'utf-8'))
    root.walkDecls((decl) => {
      if (decl.prop.startsWith('--')) {
        vars.add(decl.prop)
      }
    })
  }
  return vars
}

// Tập hợp các hậu tố tiện ích Tailwind KHÔNG phải màu sắc (kích thước, căn lề, kiểu viền, gradient...)
const TAILWIND_NON_COLOR_SUFFIXES = new Set([
  '0', '1', '2', '3', '4', '8', 'px', 'none', 'xs', 'sm', 'md', 'lg', 'xl',
  '2xl', '3xl', '4xl', '5xl', '6xl', 'base', 'left', 'center', 'right',
  'justify', 'wrap', 'nowrap', 'balance', 'pretty', 'ellipsis', 'clip',
  'solid', 'dashed', 'dotted', 'double', 'hidden', 'collapse', 'separate',
  't', 'r', 'b', 'l', 'x', 'y', 's', 'e', 'inset', 'auto', 'cover', 'contain',
  'fixed', 'local', 'scroll', 'top', 'bottom', 'clip-text', 'clip-border',
  'clip-padding', 'clip-content', 'no-repeat', 'repeat', 'repeat-x', 'repeat-y',
  'opacity', 'offset', 'offset-0', 'offset-1', 'offset-2', 'offset-4', 'offset-8',
  'gradient-to-r', 'gradient-to-l', 'gradient-to-t', 'gradient-to-b',
  'gradient-to-tr', 'gradient-to-tl', 'gradient-to-br', 'gradient-to-bl',
  'linear-to-r', 'linear-to-l', 'linear-to-t', 'linear-to-b',
  'linear-to-br', 'linear-to-tr', 'radial', 'conic',
  'transparent', 'current', 'inherit',
  'spacing-0', 'spacing-1', 'spacing-2',
])

const COLOR_UTILITY_RE =
  /(?:^|[\s'"`])(?:(?:[a-z0-9-]+|\[[^\]]+\]):)*((?:bg|text|border|ring-offset|ring|divide|outline|from|to|via)-([a-z][a-z0-9-]+))(?:\/[\d.\[\]]+)?(?=[\s'"`]|$)/g

const DARK_ONLY_AND_LEGACY_RE =
  /(?:^|[\s'"`])(?:(?:[a-z0-9-]+|\[[^\]]+\]):)*(?:text-white|bg-white|border-white|fill-white|stroke-white|text-black|bg-black|border-black)(?:\/[\d.\[\]]+)?(?=[\s'"`]|$)|--rogym-[a-z0-9-]+|\brgba?\(/g

describe('Phase 3 Contract: Member UI Hygiene (Zero Broken Tokens, Unknown Vars, Dark-Only Leaks)', () => {
  const scopeFiles = collectScopeFiles()
  const exposedThemeColors = collectExposedThemeColors()
  const definedCssVars = collectDefinedCssVariables()

  it('scans all .tsx and .ts files across member pages, member-shared components, and LoginPage', () => {
    expect(scopeFiles.length).toBeGreaterThanOrEqual(150)
    expect(scopeFiles.some((f) => f.endsWith('workout-schedule-utils.ts'))).toBe(true)
    expect(scopeFiles.some((f) => f.endsWith('LoginPage.tsx'))).toBe(true)
    expect(exposedThemeColors.size).toBeGreaterThan(50)
  })

  it('Test 1 (Zero Undefined Semantic Token Classes): every color utility matches @theme inline in theme.css', () => {
    const violations: string[] = []

    for (const filePath of scopeFiles) {
      const rel = path.relative(srcDir, filePath).replace(/\\/g, '/')
      const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/)

      lines.forEach((line, idx) => {
        // Loại bỏ prop variant của Button (không phải class CSS Tailwind)
        const sanitized = line
          .replace(/\bvariant=["'][^"']*["']/g, '')
          .replace(/['"](?:outline-white|text-muted|text-accent)['"]/g, '""')

        for (const match of sanitized.matchAll(COLOR_UTILITY_RE)) {
          const fullClass = match[1]
          const tokenName = match[2]

          if (exposedThemeColors.has(tokenName) || TAILWIND_NON_COLOR_SUFFIXES.has(tokenName)) {
            continue
          }
          if (/^(?:t|r|b|l|x|y|s|e)-(?:0|1|2|4|8|px)$/.test(tokenName)) continue
          if (/^(?:t|r|b|l|x|y|s|e)-/.test(tokenName)) {
            const sideColor = tokenName.replace(/^(?:t|r|b|l|x|y|s|e)-/, '')
            if (exposedThemeColors.has(sideColor) || TAILWIND_NON_COLOR_SUFFIXES.has(sideColor)) {
              continue
            }
          }
          if (/^(?:opacity|offset)-\d+$/.test(tokenName)) continue
          if (/^\d+$/.test(tokenName)) continue

          violations.push(`${rel}:${idx + 1} => ${fullClass}`)
        }
      })
    }

    expect(
      violations,
      `Found undefined semantic token classes:\n${violations.join('\n')}`
    ).toEqual([])
  })

  it('Test 2 (Zero Unknown CSS Variables): every var(--...) resolves to a variable defined in src/styles/**/*.css', () => {
    const violations: string[] = []

    for (const filePath of scopeFiles) {
      const rel = path.relative(srcDir, filePath).replace(/\\/g, '/')
      const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/)

      lines.forEach((line, idx) => {
        for (const match of line.matchAll(/var\((--[a-zA-Z0-9-]+)\)/g)) {
          const varName = match[1]
          if (varName.startsWith('--radix-') || varName.startsWith('--tw-')) continue
          if (!definedCssVars.has(varName)) {
            violations.push(`${rel}:${idx + 1} => var(${varName})`)
          }
        }
      })
    }

    expect(
      violations,
      `Found unknown CSS variables:\n${violations.join('\n')}`
    ).toEqual([])
  })

  it('Test 3 (Zero Dark-Only, Raw rgb/rgba, and Legacy --rogym- Leaks): preserves Dual-Theme symmetry', () => {
    const violations: string[] = []

    for (const filePath of scopeFiles) {
      const rel = path.relative(srcDir, filePath).replace(/\\/g, '/')
      const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/)

      lines.forEach((line, idx) => {
        const sanitized = line
          .replace(/\bvariant=["'][^"']*["']/g, '')
          .replace(/['"]outline-white['"]/g, '""')

        for (const match of sanitized.matchAll(DARK_ONLY_AND_LEGACY_RE)) {
          violations.push(`${rel}:${idx + 1} => ${match[0].trim()}`)
        }
      })
    }

    expect(
      violations,
      `Found Dark-only, raw rgb/rgba, or legacy --rogym- leaks:\n${violations.join('\n')}`
    ).toEqual([])
  })
})
