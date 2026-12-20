#!/usr/bin/env node

/**
 * Codemod: Migrate imports from monolithic '@/components/ui' to 8 Category Barrels.
 *
 * Usage:
 *   node scripts/migrate-ui-imports.mjs [--dry-run]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const CLIENT_DIR = path.resolve(__dirname, '..')
const SRC_DIR = path.resolve(CLIENT_DIR, 'src')
const DOCS_DIR = path.resolve(CLIENT_DIR, 'docs')
const UI_INDEX_PATH = path.resolve(SRC_DIR, 'components/ui/index.ts')

const isDryRun = process.argv.includes('--dry-run')

// 1. Build Symbol-to-Target Map from client/src/components/ui/index.ts
function buildSymbolMap() {
  if (!fs.existsSync(UI_INDEX_PATH)) {
    throw new Error(`UI index not found at ${UI_INDEX_PATH}`)
  }

  const content = fs.readFileSync(UI_INDEX_PATH, 'utf-8')
  const symbolMap = new Map()

  // Match: export { ... } from '...'
  const exportRegex = /export\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g
  let match

  while ((match = exportRegex.exec(content)) !== null) {
    const rawItems = match[1]
    const source = match[2]

    let targetBarrel = null
    if (source.includes('./actions/')) targetBarrel = '@/components/ui/actions'
    else if (source.includes('./data-display/')) targetBarrel = '@/components/ui/data-display'
    else if (source.includes('./feedback/')) targetBarrel = '@/components/ui/feedback'
    else if (source.includes('./forms/')) targetBarrel = '@/components/ui/forms'
    else if (source.includes('./layout/')) targetBarrel = '@/components/ui/layout'
    else if (source.includes('./navigation/')) targetBarrel = '@/components/ui/navigation'
    else if (source.includes('./overlay/')) targetBarrel = '@/components/ui/overlay'
    else if (source.includes('./typography/')) targetBarrel = '@/components/ui/typography'
    else if (source === '@/lib/variants') targetBarrel = '@/lib/variants'
    else if (source === '@/lib/tone-styles') targetBarrel = '@/lib/tone-styles'
    else if (source === '@/utils/status') targetBarrel = '@/utils/status'
    else {
      console.warn(`[WARN] Unknown source: ${source}`)
      continue
    }

    const items = rawItems.split(',').map((s) => s.trim()).filter(Boolean)
    for (const item of items) {
      // item can be: "type Foo", "Foo", "Foo as Bar", "type Foo as Bar"
      const cleaned = item.replace(/^type\s+/, '').trim()
      const parts = cleaned.split(/\s+as\s+/)
      const exportedName = parts[parts.length - 1].trim()
      symbolMap.set(exportedName, targetBarrel)
    }
  }

  // Fallback explicit mappings for common types/variants if not parsed
  symbolMap.set('ResponsiveColumnDef', '@/components/ui/data-display')
  symbolMap.set('VirtualColumnDef', '@/components/ui/data-display')
  symbolMap.set('BadgeShape', '@/components/ui/data-display')
  symbolMap.set('StatusTone', '@/utils/status')

  return symbolMap
}

const CATEGORY_ORDER = [
  '@/components/ui/actions',
  '@/components/ui/data-display',
  '@/components/ui/feedback',
  '@/components/ui/forms',
  '@/components/ui/layout',
  '@/components/ui/navigation',
  '@/components/ui/overlay',
  '@/components/ui/typography',
  '@/lib/variants',
  '@/lib/tone-styles',
  '@/utils/status',
]

function getTargetSortIndex(target) {
  const idx = CATEGORY_ORDER.indexOf(target)
  return idx === -1 ? 999 : idx
}

// 2. Find all target files
function getFiles(dir, extensions) {
  const results = []
  if (!fs.existsSync(dir)) return results

  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (['node_modules', '.git', 'dist', 'coverage', '.system_generated'].includes(entry.name)) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...getFiles(fullPath, extensions))
    } else if (entry.isFile() && extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath)
    }
  }
  return results
}

// 3. Transform single file content
function transformContent(content, filePath, symbolMap) {
  // Regex to match imports from '@/components/ui' or "@/components/ui"
  // Handles multi-line imports: import { ... } from '@/components/ui';
  const importRegex = /import\s+(type\s+)?\{([^}]+)\}\s+from\s+['"]@\/components\/ui['"];?/gs

  const matches = [...content.matchAll(importRegex)]
  if (matches.length === 0) return null

  // Collect all imported symbols across all @/components/ui import statements
  // Map: targetBarrel -> Array of { isType, text, name }
  const groupedImports = new Map()

  for (const m of matches) {
    const isGlobalType = Boolean(m[1])
    const rawSpecifiers = m[2]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    for (const spec of rawSpecifiers) {
      // spec could be: "type Foo", "Foo", "type Foo as Bar", "Foo as Bar"
      const isInlineType = /^type\s+/.test(spec)
      const isType = isGlobalType || isInlineType
      const cleaned = spec.replace(/^type\s+/, '').trim()
      const originalName = cleaned.split(/\s+as\s+/)[0].trim()

      const target = symbolMap.get(originalName)
      if (!target) {
        throw new Error(`[ERROR] Unknown symbol '${originalName}' in ${filePath}`)
      }

      if (!groupedImports.has(target)) {
        groupedImports.set(target, [])
      }

      // Preserve specifier text
      let specText = spec
      // If global import was type, remove redundant inline "type " if added, or keep clean
      if (isGlobalType && !isInlineType) {
        specText = `type ${spec}`
      }
      groupedImports.get(target).push({ isType, text: specText, name: originalName })
    }
  }

  // Sort targets according to CATEGORY_ORDER
  const sortedTargets = Array.from(groupedImports.keys()).sort(
    (a, b) => getTargetSortIndex(a) - getTargetSortIndex(b)
  )

  // Generate new import statements
  const newImportLines = []
  for (const target of sortedTargets) {
    const items = groupedImports.get(target)
    // De-duplicate items by text
    const uniqueItems = []
    const seen = new Set()
    for (const it of items) {
      if (!seen.has(it.text)) {
        seen.add(it.text)
        uniqueItems.push(it)
      }
    }

    // Sort specifiers alphabetically
    uniqueItems.sort((a, b) => a.name.localeCompare(b.name))

    // Check if ALL are type imports
    const allTypes = uniqueItems.every((it) => it.isType)
    if (allTypes) {
      // Clean "type " prefix from specifiers if using "import type"
      const cleanSpecifiers = uniqueItems.map((it) => it.text.replace(/^type\s+/, '')).join(', ')
      newImportLines.push(`import type { ${cleanSpecifiers} } from '${target}'`)
    } else {
      const specifiers = uniqueItems.map((it) => it.text).join(', ')
      newImportLines.push(`import { ${specifiers} } from '${target}'`)
    }
  }

  const replacementBlock = newImportLines.join('\n')

  // Replace first match with replacementBlock, and subsequent matches with empty string
  let hasReplacedFirst = false
  const updatedContent = content.replace(importRegex, () => {
    if (!hasReplacedFirst) {
      hasReplacedFirst = true
      return replacementBlock
    }
    return ''
  })

  // Clean up any double blank lines caused by removed imports
  const cleanedContent = updatedContent.replace(/\n{3,}/g, '\n\n')

  return cleanedContent
}

function main() {
  console.log('--- Bắt đầu Codemod di chuyển @/components/ui sang 8 Category Barrels ---')
  console.log(`Chế độ: ${isDryRun ? 'DRY RUN (chỉ xem, không ghi đè)' : 'THỰC THI (ghi đè file)'}`)

  const symbolMap = buildSymbolMap()
  console.log(`Đã nạp ${symbolMap.size} symbols từ UI index.`)

  const codeFiles = getFiles(SRC_DIR, ['.ts', '.tsx'])
  const docFiles = [
    path.resolve(CLIENT_DIR, 'src/components/README.md'),
    ...getFiles(DOCS_DIR, ['.md']),
  ]

  const allFiles = [...codeFiles, ...docFiles].filter(
    (f) => path.resolve(f) !== UI_INDEX_PATH
  )

  let transformedCount = 0
  let errorCount = 0

  for (const file of allFiles) {
    const content = fs.readFileSync(file, 'utf-8')
    try {
      const transformed = transformContent(content, file, symbolMap)
      if (transformed !== null && transformed !== content) {
        transformedCount++
        const rel = path.relative(CLIENT_DIR, file)
        console.log(`  [TRANSFORM] ${rel}`)
        if (!isDryRun) {
          fs.writeFileSync(file, transformed, 'utf-8')
        }
      }
    } catch (err) {
      errorCount++
      console.error(err.message)
    }
  }

  console.log('\n--- TỔNG KẾT ---')
  console.log(`Tổng số files đã quét: ${allFiles.length}`)
  console.log(`Số files được chuyển đổi: ${transformedCount}`)
  console.log(`Số lỗi phát sinh: ${errorCount}`)

  if (errorCount > 0) {
    process.exit(1)
  }
}

main()
