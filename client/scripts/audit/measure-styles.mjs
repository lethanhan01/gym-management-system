import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Resolve clientRoot and repoRoot
const clientRoot = path.resolve(__dirname, '../..')
const repoRoot = path.resolve(clientRoot, '..')
const srcRoot = path.join(clientRoot, 'src')
const reportsDir = path.join(repoRoot, 'docs/VI/semantic-design/reports')

if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true })
}

const ALLOWED_EXTS = new Set(['.ts', '.tsx', '.css'])

function isTestFile(rel) {
  return (
    rel.includes('.test.') ||
    rel.includes('.spec.') ||
    rel.includes('/__tests__/') ||
    rel.startsWith('src/test/') ||
    rel.startsWith('tests/')
  )
}

function getAllFiles(dirPath, arrayOfFiles = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)
    if (entry.isDirectory()) {
      if (
        entry.name === 'node_modules' ||
        entry.name === 'dist' ||
        entry.name === 'coverage' ||
        entry.name === '.git'
      ) {
        continue
      }
      getAllFiles(fullPath, arrayOfFiles)
    } else {
      const ext = path.extname(entry.name)
      if (ALLOWED_EXTS.has(ext)) {
        arrayOfFiles.push(fullPath)
      }
    }
  }

  return arrayOfFiles
}

// Regex patterns
const HEX_REGEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g
const RAW_PALETTE_REGEX =
  /\b(bg|text|border|ring|from|to|via|fill|stroke)-(red|green|blue|amber|yellow|gray|slate|zinc|emerald|teal|white|black|orange|purple|violet|neutral|rose|sky|indigo|pink)(-\d{2,3})?(?:\/\d+)?\b/g
const ROGYM_TOKEN_REF_REGEX =
  /(?:var\(--rogym-[a-zA-Z0-9_-]+\)|\b[a-zA-Z0-9:_-]*rogym-[a-zA-Z0-9_-]+)/g
const COMPONENT_TOKEN_DECL_REGEX = /^\s*--rogym-[a-zA-Z0-9_-]+\s*:/gm
const INLINE_STYLE_REGEX = /\bstyle=\{\{?/g
const DARK_VARIANT_REGEX = /\bdark:[a-zA-Z0-9_-]+/g

function countMatches(regex, content) {
  const matches = content.match(regex)
  return matches ? matches.length : 0
}

const allFilePaths = getAllFiles(srcRoot)
const fileMetrics = []

let totalHex = 0
let totalRawPalette = 0
let totalRogymRefs = 0
let totalComponentTokenDecls = 0
let totalInlineStyles = 0
let totalDarkVariants = 0

for (const filePath of allFilePaths) {
  const relPath = path.relative(clientRoot, filePath).replaceAll('\\', '/')

  // Skip test files for style measurement baseline
  if (isTestFile(relPath)) continue

  const content = fs.readFileSync(filePath, 'utf-8')
  const ext = path.extname(relPath)

  // HEX count: in TS/TSX, and in CSS files outside tokens.css
  let hexCount = 0
  if (relPath !== 'src/styles/tokens.css') {
    hexCount = countMatches(HEX_REGEX, content)
  }

  const rawPaletteCount = countMatches(RAW_PALETTE_REGEX, content)
  const rogymTokenRefs = countMatches(ROGYM_TOKEN_REF_REGEX, content)

  let componentTokenDecls = 0
  if (relPath.startsWith('src/styles/components/')) {
    componentTokenDecls = countMatches(COMPONENT_TOKEN_DECL_REGEX, content)
  }

  let inlineStyleCount = 0
  if (ext === '.tsx' || ext === '.ts') {
    inlineStyleCount = countMatches(INLINE_STYLE_REGEX, content)
  }

  const darkVariantCount = countMatches(DARK_VARIANT_REGEX, content)

  // Only store if there is at least one non-zero metric
  const hasActivity =
    hexCount > 0 ||
    rawPaletteCount > 0 ||
    rogymTokenRefs > 0 ||
    componentTokenDecls > 0 ||
    inlineStyleCount > 0 ||
    darkVariantCount > 0

  if (hasActivity) {
    fileMetrics.push({
      file: relPath,
      hexCount,
      rawPaletteCount,
      rogymTokenRefs,
      componentTokenDecls,
      inlineStyleCount,
      darkVariantCount,
    })
  }

  totalHex += hexCount
  totalRawPalette += rawPaletteCount
  totalRogymRefs += rogymTokenRefs
  totalComponentTokenDecls += componentTokenDecls
  totalInlineStyles += inlineStyleCount
  totalDarkVariants += darkVariantCount
}

// Sort alphabetically by file path
fileMetrics.sort((a, b) => a.file.localeCompare(b.file))

const reportData = {
  timestamp: new Date().toISOString(),
  scanTarget: 'client/src/',
  totalFilesScanned: allFilePaths.filter((f) => !isTestFile(path.relative(clientRoot, f))).length,
  filesWithStyleActivity: fileMetrics.length,
  totals: {
    hexCount: totalHex,
    rawPaletteCount: totalRawPalette,
    rogymTokenRefs: totalRogymRefs,
    componentTokenDecls: totalComponentTokenDecls,
    inlineStyleCount: totalInlineStyles,
    darkVariantCount: totalDarkVariants,
  },
  files: fileMetrics,
}

// Write JSON report
const jsonPath = path.join(reportsDir, 'style-baseline.json')
fs.writeFileSync(jsonPath, JSON.stringify(reportData, null, 2), 'utf-8')

// Generate Markdown report
let mdContent = `# Báo Cáo Đo Đạc Style Baseline (Phase 0)

> Tự động tạo bởi \`scripts/audit/measure-styles.mjs\` vào lúc ${reportData.timestamp}.
> Phạm vi quét: \`${reportData.scanTarget}\` (bỏ qua test files).

## 1. Tổng Hợp Toàn Dự Án

| Chỉ số | Giá trị Hiện tại | Mục tiêu Sau Dự án |
|---|---|---|
| **Tổng số files quét** | ${reportData.totalFilesScanned} | – |
| **Số files có vết style/token** | ${reportData.filesWithStyleActivity} | – |
| **HEX hardcode (TSX & CSS ngoài tokens.css)** | **${reportData.totals.hexCount}** | **0** |
| **Class raw palette Tailwind** | **${reportData.totals.rawPaletteCount}** | **0** |
| **Tham chiếu token cũ (\`rogym-*\`)** | **${reportData.totals.rogymTokenRefs}** | **0** |
| **Khai báo token cục bộ trong \`components/*.css\`** | **${reportData.totals.componentTokenDecls}** | **0** |
| **Inline styles (\`style={{...}}\`)** | ${reportData.totals.inlineStyleCount} | Giảm thiểu |
| **Dark variant Tailwind (\`dark:*\`)** | ${reportData.totals.darkVariantCount} | Chuẩn hóa |

## 2. Thống Kê Chi Tiết Từng File

| File | HEX | Raw Palette | \`rogym-*\` Refs | Component Decls | Inline Styles | Dark Variants |
|---|---|---|---|---|---|---|
`

for (const row of fileMetrics) {
  mdContent += `| \`${row.file}\` | ${row.hexCount} | ${row.rawPaletteCount} | ${row.rogymTokenRefs} | ${row.componentTokenDecls} | ${row.inlineStyleCount} | ${row.darkVariantCount} |\n`
}

const mdPath = path.join(reportsDir, 'style-baseline.md')
fs.writeFileSync(mdPath, mdContent, 'utf-8')

console.log('='.repeat(78))
console.log('RoGym Style Baseline Measurement — Phase 0 Report')
console.log('='.repeat(78))
console.log(`Scan Target                 : ${reportData.scanTarget}`)
console.log(`Production Files Scanned    : ${reportData.totalFilesScanned}`)
console.log(`Files with Style Indicators : ${reportData.filesWithStyleActivity}`)
console.log(`Total HEX in TSX/CSS        : ${reportData.totals.hexCount}`)
console.log(`Total Raw Palette Classes   : ${reportData.totals.rawPaletteCount}`)
console.log(`Total rogym-* Token Refs    : ${reportData.totals.rogymTokenRefs}`)
console.log(`Total Component Token Decls : ${reportData.totals.componentTokenDecls}`)
console.log(`Total Inline Styles         : ${reportData.totals.inlineStyleCount}`)
console.log(`Total Dark Variants         : ${reportData.totals.darkVariantCount}`)
console.log('='.repeat(78))
console.log(`[PASS] JSON Report exported : ${jsonPath}`)
console.log(`[PASS] Markdown Report      : ${mdPath}`)
