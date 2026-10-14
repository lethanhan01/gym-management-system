import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import postcss, { type Root, type Rule, type AtRule, type Declaration } from 'postcss'

interface TokenMap {
  [selectorOrScope: string]: {
    [tokenName: string]: string
  }
}

/**
 * Resolver for CSS variables supporting recursion, fallback values, and circular reference guard.
 */
export function resolveCssVariables(rawMap: TokenMap, rootScopeKey = ':root'): TokenMap {
  const resolved: TokenMap = {}
  const rootScope = rawMap[rootScopeKey] || {}

  function resolveValue(
    value: string,
    currentScope: Record<string, string>,
    chain: string[] = []
  ): string {
    let result = ''
    let i = 0

    while (i < value.length) {
      if (value.startsWith('var(', i)) {
        // Find matching closing parenthesis
        let openParens = 1
        let j = i + 4
        while (j < value.length && openParens > 0) {
          if (value[j] === '(') openParens++
          else if (value[j] === ')') openParens--
          j++
        }

        if (openParens === 0) {
          const inner = value.slice(i + 4, j - 1).trim()
          // Split inner into varName and fallback (first comma at depth 0)
          let commaIdx = -1
          let innerParens = 0
          for (let k = 0; k < inner.length; k++) {
            if (inner[k] === '(') innerParens++
            else if (inner[k] === ')') innerParens--
            else if (inner[k] === ',' && innerParens === 0) {
              commaIdx = k
              break
            }
          }

          let varName = inner
          let fallback: string | undefined

          if (commaIdx !== -1) {
            varName = inner.slice(0, commaIdx).trim()
            fallback = inner.slice(commaIdx + 1).trim()
          }

          if (chain.includes(varName)) {
            throw new Error(
              `Circular CSS variable reference detected: ${[...chain, varName].join(' -> ')}`
            )
          }

          if (chain.length > 5) {
            throw new Error(`Maximum variable recursion depth (5) exceeded for: ${varName}`)
          }

          const nextChain = [...chain, varName]
          const targetVal =
            currentScope[varName] !== undefined ? currentScope[varName] : rootScope[varName]

          let replacement: string
          if (targetVal !== undefined) {
            replacement = resolveValue(targetVal, currentScope, nextChain)
          } else if (fallback !== undefined) {
            replacement = resolveValue(fallback, currentScope, nextChain)
          } else {
            replacement = `var(${varName})`
          }

          result += replacement
          i = j
          continue
        }
      }

      result += value[i]
      i++
    }

    return result
  }

  const sortedScopes = Object.keys(rawMap).sort()
  for (const scope of sortedScopes) {
    resolved[scope] = {}
    const scopeTokens = rawMap[scope]
    const sortedTokenNames = Object.keys(scopeTokens).sort()

    for (const tokenName of sortedTokenNames) {
      const rawVal = scopeTokens[tokenName]
      resolved[scope][tokenName] = resolveValue(rawVal, scopeTokens)
    }
  }

  return resolved
}

/**
 * Parses CSS files with PostCSS to extract CSS variable declarations.
 */
export function parseCssTokens(): TokenMap {
  const stylesDir = path.resolve(__dirname, '..')
  const tokensCssPath = path.join(stylesDir, 'tokens.css')
  const componentsDir = path.join(stylesDir, 'components')

  const rawTokens: TokenMap = {}

  function addDecl(scope: string, prop: string, value: string) {
    if (!prop.startsWith('--')) return
    if (!rawTokens[scope]) {
      rawTokens[scope] = {}
    }
    rawTokens[scope][prop] = value.trim()
  }

  // 1. Parse tokens.css
  if (fs.existsSync(tokensCssPath)) {
    const css = fs.readFileSync(tokensCssPath, 'utf-8')
    const rootNode = postcss.parse(css, { from: tokensCssPath })

    rootNode.walk((node) => {
      if (node.type === 'decl' && node.prop.startsWith('--')) {
        const decl = node as Declaration
        const parent = decl.parent as Rule | undefined
        if (!parent || parent.type !== 'rule') return

        let scope = parent.selector
        const grandParent = parent.parent as AtRule | Root | undefined

        if (grandParent && grandParent.type === 'atrule') {
          if (grandParent.name === 'media') {
            scope = `@media ${grandParent.params} > ${parent.selector}`
          } else if (grandParent.name === 'layer') {
            scope = parent.selector // Keep :root or .theme, .dark
          }
        }

        addDecl(scope, decl.prop, decl.value)
      }
    })
  }

  // 2. Parse styles/components/*.css
  if (fs.existsSync(componentsDir)) {
    const compFiles = fs
      .readdirSync(componentsDir)
      .filter((file) => file.endsWith('.css'))
      .sort()

    for (const compFile of compFiles) {
      const compPath = path.join(componentsDir, compFile)
      const css = fs.readFileSync(compPath, 'utf-8')
      const rootNode = postcss.parse(css, { from: compPath })

      rootNode.walkDecls((decl) => {
        if (decl.prop.startsWith('--')) {
          const parent = decl.parent as Rule | undefined
          const selector = parent && parent.type === 'rule' ? parent.selector : ':root'
          const scope = `components/${compFile} > ${selector}`
          addDecl(scope, decl.prop, decl.value)
        }
      })
    }
  }

  return rawTokens
}

describe('Phase 0 Oracle: CSS Token Computed Snapshot (P0-02)', () => {
  it('parses tokens.css and components/*.css and generates reproducible computed token snapshot', () => {
    const rawTokens = parseCssTokens()
    expect(Object.keys(rawTokens).length).toBeGreaterThan(0)
    expect(rawTokens[':root']).toBeDefined()

    const computedTokens = resolveCssVariables(rawTokens, ':root')

    // Verify key core tokens are properly resolved to hex/string values
    expect(computedTokens[':root']['--rogym-green']).toBe('#06c384')
    expect(computedTokens[':root']['--rogym-teal']).toBe('#42e09e')
    expect(computedTokens[':root']['--primary']).toBe('#06c384')
    expect(computedTokens[':root']['--background']).toBe('#080e0b')
    expect(computedTokens[':root']['--border-teal-focus']).toBeUndefined() // check correct name
    expect(computedTokens[':root']['--rogym-border-teal-focus']).toBe('#42e09e')

    // Snapshot Oracle lock
    expect(computedTokens).toMatchSnapshot()
  })

  it('correctly handles circular references and prevents infinite loops', () => {
    const circularMap: TokenMap = {
      ':root': {
        '--var-a': 'var(--var-b)',
        '--var-b': 'var(--var-c)',
        '--var-c': 'var(--var-a)',
      },
    }

    expect(() => resolveCssVariables(circularMap, ':root')).toThrowError(
      /Circular CSS variable reference/
    )
  })

  it('correctly resolves fallback values when variable is undefined', () => {
    const fallbackMap: TokenMap = {
      ':root': {
        '--defined-var': '#111111',
        '--using-fallback': 'var(--undefined-var, #ff00ff)',
        '--using-nested-fallback': 'var(--missing-1, var(--defined-var, #000000))',
      },
    }

    const resolved = resolveCssVariables(fallbackMap, ':root')
    expect(resolved[':root']['--using-fallback']).toBe('#ff00ff')
    expect(resolved[':root']['--using-nested-fallback']).toBe('#111111')
  })
})
