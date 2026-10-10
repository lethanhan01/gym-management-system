#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'

const startTime = performance.now()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientRoot = path.resolve(__dirname, '..')
const srcRoot = path.join(clientRoot, 'src')

// ============================================================================
// CLI OPTIONS & ARGUMENT PARSING
// ============================================================================
const args = process.argv.slice(2)

const hasFlag = (flag) => args.includes(flag)
const getArgValue = (prefix) => {
  const match = args.find((a) => a.startsWith(`${prefix}=`))
  if (match) return match.split('=')[1]
  const idx = args.indexOf(prefix)
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1]
  return null
}

const showHelp = hasFlag('--help') || hasFlag('-h')
const isStrict = hasFlag('--strict')
const isSummaryOnly = hasFlag('--summary')
const isErrorsOnly = hasFlag('--errors-only')
const formatArg = getArgValue('--format') || 'text'
const isJsonFormat = formatArg === 'json'
const targetPathFilter = getArgValue('--path')
const targetRuleFilter = getArgValue('--rule')

// ANSI Color Helpers
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m',
}

// ============================================================================
// HELP MANUAL
// ============================================================================
if (showHelp) {
  console.log(`
${c.bold}${c.cyan}RoGym Conventions Suite — Static Audit Engine (16 Rules Enterprise)${c.reset}
Usage:
  node client/scripts/audit-conventions.mjs [options]

Options:
  ${c.yellow}--help, -h${c.reset}          Hiển thị tài liệu hướng dẫn và danh sách 13 rules.
  ${c.yellow}--strict${c.reset}            Thoát với Exit Code 1 nếu phát hiện vi phạm [ERROR].
  ${c.yellow}--errors-only${c.reset}       Chỉ quét và báo cáo 6 rules nghiêm trọng cấp [ERROR], bỏ qua [WARN].
  ${c.yellow}--format=<text|json>${c.reset} Định dạng xuất kết quả: 'text' (mặc định) hoặc 'json' (cho CI/CD).
  ${c.yellow}--path=<dir|file>${c.reset}   Chỉ quét các file nằm trong đường dẫn chỉ định (vd: --path=src/components/ui).
  ${c.yellow}--rule=<rule_name>${c.reset}  Chỉ quét kiểm tra 1 rule duy nhất (vd: --rule=HEX_COLOR_ONLY_IN_CSS).
  ${c.yellow}--summary${c.reset}           Chỉ hiển thị bảng tổng kết số lượng vi phạm, không in chi tiết từng dòng.

Danh sách 16 Rules Enterprise:
  1. ${c.red}[ERROR]${c.reset}   ${c.bold}HEX_COLOR_ONLY_IN_CSS${c.reset}      : Cấm rgba(), rgb(), hsl(), hsla(), color-mix(), #fff trong CSS.
  2. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_RAW_INTERACTIVE_ELEMENTS${c.reset}: Cấm <button>, <a>, <form> raw ngoài thư mục ui/ và shared/.
  3. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_DANGEROUS_HTML${c.reset}          : Cấm dangerouslySetInnerHTML chưa kiểm soát.
  4. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_UNSAFE_TARGET_BLANK${c.reset}     : Bắt buộc rel="noopener noreferrer" khi dùng target="_blank".
  5. ${c.red}[ERROR]${c.reset}   ${c.bold}FORWARD_REF_NAME${c.reset}           : Bắt buộc gán displayName khi dùng forwardRef.
  6. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_RAW_COLORS_IN_JSX${c.reset}       : Cấm mã màu thô (HEX, RGB, RGBA, HSL) trong JSX (Tailwind arbitrary, style, props).
  7. ${c.yellow}[WARN]${c.reset}    ${c.bold}NO_NONSEMANTIC_TAGS${c.reset}        : Cấm <div>, <span>, <b>, <i>, <u> thiếu comment exception.
  8. ${c.yellow}[WARN]${c.reset}    ${c.bold}NO_INLINE_STYLE${c.reset}             : Cấm style={{...}} inline (trừ CSS variables tone).
  9. ${c.yellow}[WARN]${c.reset}    ${c.bold}NO_UNSTABLE_KEY${c.reset}              : Cấm dùng key={index} hoặc key={i} trong JSX.
  10. ${c.yellow}[WARN]${c.reset}   ${c.bold}SEMANTIC_CLICK${c.reset}               : Thẻ non-interactive có onClick bắt buộc có ARIA role.
  11. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_TS_ANY${c.reset}                    : Cấm : any, as any, <any>, Record<..., any>, Promise<any>.
  12. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_MAGIC_Z_INDEX${c.reset}             : Cấm z-[9999], z-[100] tùy tiện; bắt buộc dùng thang z-index chuẩn.
  13. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_RAW_SVG_IN_JSX${c.reset}           : Cấm nhúng raw thẻ <svg> trực tiếp trên page; dùng lucide-react hoặc <Icon>.
  14. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_HARDCODED_API_URL${c.reset}        : Cấm hardcode URL /api/v1/... trong component UI; gọi qua services.
  15. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_EFFECT_FETCH${c.reset}              : Cấm gọi fetch/axios/api/Service trực tiếp trong useEffect.
  16. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_CONSOLE_LOG${c.reset}               : Cấm console.log còn sót lại trong mã nguồn.
`)
  process.exit(0)
}

// ============================================================================
// SCANNING HELPERS
// ============================================================================
const ALLOWED_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.css'])

function isTestFile(rel) {
  return (
    rel.includes('.test.') ||
    rel.includes('.spec.') ||
    rel.startsWith('src/test/') ||
    rel.startsWith('tests/')
  )
}

function getTagBlock(lines, idx, maxLines = 8) {
  const endIdx = Math.min(lines.length, idx + maxLines)
  let block = ''
  for (let i = idx; i < endIdx; i++) {
    const current = lines[i]
    block += ` ${current}`
    if (current.includes('>')) {
      break
    }
  }
  return block
}

function isInsideUseEffect(lines, idx) {
  const before = lines.slice(Math.max(0, idx - 30), idx).join('\n')
  const lastEffectIdx = before.lastIndexOf('useEffect')
  if (lastEffectIdx === -1) return false
  const effectBody = before.slice(lastEffectIdx)
  const isClosed = effectBody.includes('},') || effectBody.includes('})') || /\}[ \t]*(?:\[|\))/.test(effectBody)
  return !isClosed
}

// ============================================================================
// DEFINITION OF 13 RULES & SEVERITY CLASSIFICATION
// ============================================================================
const RULES = {
  HEX_COLOR_ONLY_IN_CSS: {
    severity: 'ERROR',
    description: '100% thuộc tính màu sắc trong CSS phải dùng mã HEX (6 hoặc 8 ký tự).',
    filter: (rel) => rel.endsWith('.css') && rel.startsWith('src/styles/'),
    checkLine: (line) => {
      if (line.includes('❌') || line.includes("Don't") || line.includes('CẤM')) return false
      return /rgba?\(|hsla?\(|color-mix\(|#[0-9a-fA-F]{3}(?![0-9a-fA-F])/.test(line)
    },
    message: 'Chứa màu không đúng chuẩn 6 hoặc 8 ký tự HEX trong CSS (cấm rgb/rgba/hsl/hsla/color-mix và shorthand 3-digit)',
  },
  NO_RAW_INTERACTIVE_ELEMENTS: {
    severity: 'ERROR',
    description: 'Cấm sử dụng trực tiếp <button>, <a>, <form> ngoài thư mục ui/ và shared/.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return null
      if (/<button(?:\s|>|$)/.test(line)) return 'Dùng thẻ <button> trần thay vì primitive <Button>'
      if (/<form(?:\s|>|$)/.test(line)) return 'Dùng thẻ <form> trần thay vì primitive <Form>'
      if (/<a(?:\s|>|$)/i.test(line)) {
        const tagBlock = getTagBlock(lines, idx)
        if (/href=/i.test(tagBlock)) {
          return 'Dùng thẻ <a href> trần thay vì <ButtonLink> hoặc <ButtonAnchor>'
        }
      }
      return null
    },
  },
  NO_DANGEROUS_HTML: {
    severity: 'ERROR',
    description: 'Cấm sử dụng thuộc tính dangerouslySetInnerHTML chưa qua kiểm soát.',
    filter: (rel) => (rel.endsWith('.tsx') || rel.endsWith('.ts')) && !isTestFile(rel),
    checkLine: (line) => {
      if (line.trim().startsWith('//') || line.trim().startsWith('{/*')) return false
      return line.includes('dangerouslySetInnerHTML')
    },
    message: 'Sử dụng thuộc tính dangerouslySetInnerHTML có nguy cơ bảo mật XSS',
  },
  NO_UNSAFE_TARGET_BLANK: {
    severity: 'ERROR',
    description: 'target="_blank" bắt buộc phải đi kèm rel="noopener noreferrer" hoặc rel="noreferrer".',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      if (line.trim().startsWith('//') || line.trim().startsWith('{/*')) return false
      if (/target=["']_blank["']/.test(line)) {
        const context = lines.slice(Math.max(0, idx - 2), Math.min(lines.length, idx + 3)).join(' ')
        if (!/rel=["'][^"']*(?:noopener|noreferrer)[^"']*["']/.test(context)) {
          return true
        }
      }
      return false
    },
    message: 'target="_blank" thiếu rel="noopener noreferrer" gây lỗ hổng Reverse Tabnabbing',
  },
  FORWARD_REF_NAME: {
    severity: 'ERROR',
    description: 'Component sử dụng forwardRef bắt buộc phải gán displayName.',
    filter: (rel) =>
      (rel.endsWith('.tsx') || rel.endsWith('.ts')) &&
      rel.startsWith('src/components/') &&
      !isTestFile(rel),
    checkFile: (content, rel) => {
      const violations = []
      const lines = content.split('\n')
      const namedMatches = [...content.matchAll(/(?:const|let|var)\s+([A-Z]\w*)\s*=\s*(?:React\.)?forwardRef/g)]
      const checkedNames = new Set()

      for (const match of namedMatches) {
        const compName = match[1]
        checkedNames.add(compName)
        const hasDisplayName = new RegExp(String.raw`\b${compName}\.displayName\s*=`).test(content)
        if (!hasDisplayName) {
          const lineIdx = lines.findIndex((l) => l.includes(match[0]))
          violations.push({
            line: lineIdx !== -1 ? lineIdx + 1 : 1,
            text: `Component "${compName}" trong ${path.basename(rel)} dùng forwardRef nhưng thiếu ${compName}.displayName`,
          })
        }
      }

      if (checkedNames.size === 0 && (content.includes('forwardRef<') || content.includes('forwardRef('))) {
        if (!content.includes('.displayName =') && !content.includes('.displayName=')) {
          violations.push({
            line: 1,
            text: `${path.basename(rel)} dùng forwardRef nhưng thiếu displayName`,
          })
        }
      }

      return violations
    },
  },
  NO_NONSEMANTIC_TAGS: {
    severity: 'WARNING',
    description: 'Cấm thẻ <div>, <span>, <b>, <i>, <u> ngoài UI Primitives mà thiếu comment exception-nonsemantic.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      const hasNonSemantic = /<(?:div|span|b|i|u)[\s>]/.test(line)
      if (hasNonSemantic) {
        if (line.includes('exception-nonsemantic')) return false
        const prev1 = idx > 0 ? lines[idx - 1] : ''
        const prev2 = idx > 1 ? lines[idx - 2] : ''
        if (prev1.includes('exception-nonsemantic') || prev2.includes('exception-nonsemantic')) {
          return false
        }
        return true
      }
      return false
    },
    message: 'Thẻ non-semantic (div/span/b/i/u) thiếu comment chú thích {/* exception-nonsemantic: [lý do] */}',
  },
  NO_INLINE_STYLE: {
    severity: 'WARNING',
    description: 'Cấm style={{...}} inline trong JSX (ngoại trừ CSS variable tone hoặc exception).',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (line.includes('--rogym-tone') || line.includes('exception-style')) return false

      if (/style=\{\s*\{/.test(line)) {
        return true
      }
      if (trimmed.endsWith('style={')) {
        const nextLine = idx + 1 < lines.length ? lines[idx + 1].trim() : ''
        if (nextLine.startsWith('{') && !nextLine.includes('--rogym-tone') && !nextLine.includes('exception-style')) {
          return true
        }
      }
      return false
    },
    message: 'Sử dụng style={{...}} inline trong JSX thay vì Tailwind utility classes',
  },
  NO_UNSTABLE_KEY: {
    severity: 'WARNING',
    description: 'Cấm dùng key={index} hoặc key={i} hoặc key={`${index}`} không ổn định trong JSX.',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      return /key=\{[^}]*(?<![\w.])(?:index|idx|\bi\b|itemIndex)[^}]*\}/.test(line)
    },
    message: 'Sử dụng key không ổn định (chứa index/idx/i) trong danh sách động JSX',
  },
  SEMANTIC_CLICK: {
    severity: 'WARNING',
    description: 'Thẻ non-interactive có onClick bắt buộc phải có ARIA role tương ứng.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (/<(?:div|span|p|article|section|li)(?:\s|>|$)/i.test(line)) {
        const tagBlock = getTagBlock(lines, idx, 10)
        if (/onClick=/i.test(tagBlock) && !/role=["'][a-z]+["']/i.test(tagBlock)) {
          return true
        }
      }
      return false
    },
    message: 'Thẻ non-interactive có onClick nhưng thiếu ARIA role (role="button" / role="tab")',
  },
  NO_TS_ANY: {
    severity: 'WARNING',
    description: 'Cấm khai báo kiểu lỏng lẻo : any, as any, <any>, Record<..., any>, Promise<any> trong TypeScript.',
    filter: (rel) => (rel.endsWith('.ts') || rel.endsWith('.tsx')) && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return false
      let codeOnly = line
      const commentIdx = codeOnly.indexOf('//')
      if (commentIdx !== -1) {
        codeOnly = codeOnly.slice(0, commentIdx)
      }
      codeOnly = codeOnly.replaceAll(/\{\/\*[^*]*\*\/\}/g, '')
      const hasDirectAny = /:\s*any(?:\[\]|\b)|as\s+any(?:\[\]|\b)|<any>/.test(codeOnly)
      const hasGenericAny = /(?:Promise|Array)<any>|(?:Record|Map)<[^>]*,\s*any>/.test(codeOnly)
      return hasDirectAny || hasGenericAny
    },
    message: 'Sử dụng kiểu TypeScript lỏng lẻo (any / as any / <any> / Promise<any> / Record<..., any>)',
  },
  NO_RAW_COLORS_IN_JSX: {
    severity: 'ERROR',
    description: 'Cấm hardcode mã màu thô (HEX, RGB, RGBA, HSL) trong JSX/TSX (Tailwind arbitrary, style, props).',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (line.includes('exception-color') || line.includes('exception-nonsemantic')) return false
      // 1. Tailwind arbitrary classes with raw colors: bg-[#...], text-[rgb(...)], border-[rgba(...)]
      if (/(?:bg|text|border|fill|stroke|ring|shadow|from|to|via|accent|outline)-\[(?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()[^\]]*\]/i.test(line)) {
        return true
      }
      // 2. Inline style with raw color: color: '#...', backgroundColor: 'rgb(...)'
      if (/style=\{\{[^}]*(?:color|background|border|fill|stroke):\s*['"`](?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()/i.test(line)) {
        return true
      }
      // 3. Raw color props on elements: fill="#...", stroke="rgba(...)" (trừ token imports)
      if (/(?:fill|stroke|color)=["'](?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()["']/i.test(line)) {
        return true
      }
      return false
    },
    message: 'Hardcode mã màu thô (HEX/RGB/RGBA/HSL) trong JSX. Bắt buộc dùng semantic tokens (bg-card, text-primary) hoặc TOKEN_COLORS.',
  },
  NO_MAGIC_Z_INDEX: {
    severity: 'WARNING',
    description: 'Cấm dùng magic z-index (z-[9999], z-[100]) tùy tiện; dùng thang z-index chuẩn.',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      return /z-\[(?:9999|999|1000|[0-9]{3,})\]/.test(line)
    },
    message: 'Sử dụng Magic Z-Index tùy tiện. Bắt buộc dùng thang tầng bậc z-index phân tầng chuẩn.',
  },
  NO_RAW_SVG_IN_JSX: {
    severity: 'WARNING',
    description: 'Cấm nhúng raw thẻ <svg> trực tiếp trên page; dùng lucide-react hoặc primitive <Icon>.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !isTestFile(rel) &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/'),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (line.includes('exception-nonsemantic') || line.includes('exception-svg')) return false
      return /<svg\b/.test(line)
    },
    message: 'Nhúng thẻ <svg> raw trực tiếp trên page. Bắt buộc dùng icon từ lucide-react hoặc UI primitive <Icon>.',
  },
  NO_HARDCODED_API_URL: {
    severity: 'WARNING',
    description: 'Cấm hardcode URL endpoint (/api/v1/..., http://...) trực tiếp trong component UI.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !isTestFile(rel) &&
      !rel.startsWith('src/services/') &&
      !rel.startsWith('src/lib/'),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      return /['"`]\/api\/v1\//.test(line)
    },
    message: 'Hardcode chuỗi endpoint API (/api/v1/...) trong component UI. Bắt buộc gọi qua tầng services.',
  },
  NO_EFFECT_FETCH: {
    severity: 'WARNING',
    description: 'Cấm gọi API (fetch, axios, api, Service) trực tiếp trong useEffect thay vì dùng TanStack Query.',
    filter: (rel) => (rel.endsWith('.tsx') || rel.endsWith('.ts')) && !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      const isApiCall = /(?:fetch\(|axios\.(?:get|post|put|patch|delete)\(|api\.(?:get|post|put|patch|delete)\(|Service\.\w+\()/.test(line)
      if (isApiCall) {
        return isInsideUseEffect(lines, idx)
      }
      return false
    },
    message: 'Gọi API trực tiếp bên trong useEffect thay vì dùng TanStack Query v5',
  },
  NO_CONSOLE_LOG: {
    severity: 'WARNING',
    description: 'Cấm lệnh console.log còn sót lại trong mã nguồn.',
    filter: (rel) =>
      (rel.endsWith('.ts') || rel.endsWith('.tsx') || rel.endsWith('.js') || rel.endsWith('.mjs')) &&
      !isTestFile(rel) &&
      !rel.startsWith('scripts/'),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*') || trimmed.startsWith('*')) return false
      return /console\.log\(/.test(line)
    },
    message: 'Lệnh console.log còn sót lại trong mã nguồn',
  },
}

// ============================================================================
// FILE DISCOVERY & I/O OPTIMIZATION
// ============================================================================
function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles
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

// ============================================================================
// SCANNING EXECUTION
// ============================================================================
const scanDir = targetPathFilter
  ? path.resolve(clientRoot, targetPathFilter)
  : srcRoot

let allFilePaths = []
if (fs.existsSync(scanDir)) {
  allFilePaths = fs.statSync(scanDir).isDirectory() ? getAllFiles(scanDir) : [scanDir]
}

let ruleKeys = targetRuleFilter ? [targetRuleFilter] : Object.keys(RULES)

// Kiểm tra rule hợp lệ nếu có filter
for (const rk of ruleKeys) {
  if (!RULES[rk]) {
    console.error(`[ERROR] Rule không hợp lệ: "${rk}". Dùng --help để xem danh sách 13 rules.`)
    process.exit(1)
  }
}

// Lọc chỉ các rule cấp ERROR nếu có cờ --errors-only
if (isErrorsOnly) {
  ruleKeys = ruleKeys.filter((rk) => RULES[rk].severity === 'ERROR')
  if (ruleKeys.length === 0) {
    console.error(`[ERROR] Không có rule [ERROR] nào phù hợp với bộ lọc hiện tại.`)
    process.exit(1)
  }
}

if (!isJsonFormat) {
  console.log('='.repeat(78))
  console.log(`${c.bold}${c.cyan}RoGym Conventions Suite — Static Audit Engine (16 Rules Enterprise)${c.reset}`)
  console.log(`Scan Target: ${targetPathFilter || 'client/src/'}`)
  const modeLabel = isStrict
    ? `${c.red}[STRICT (Exit 1 on Errors)]${c.reset}`
    : `${c.green}[REPORTING / SUMMARY]${c.reset}`
  const errorsOnlyTag = isErrorsOnly ? ` ${c.red}[ERRORS ONLY]${c.reset}` : ''
  console.log(`Execution Mode: ${modeLabel}${errorsOnlyTag}`)
  if (targetRuleFilter) {
    console.log(`Active Rule Filter: ${c.yellow}${targetRuleFilter}${c.reset}`)
  }
  console.log('='.repeat(78))
}

const ruleStats = {}
for (const rk of ruleKeys) {
  ruleStats[rk] = {
    errors: 0,
    warnings: 0,
    violations: [],
  }
}

let scannedFilesCount = 0

for (const filePath of allFilePaths) {
  const relPath = path.relative(clientRoot, filePath).replaceAll('\\', '/')

  // Tối ưu hóa I/O đĩa: Chỉ đọc nội dung file nếu có ít nhất 1 rule áp dụng
  const matchingRules = ruleKeys.filter((rk) => RULES[rk].filter(relPath))
  if (matchingRules.length === 0) {
    continue
  }

  scannedFilesCount++
  const content = fs.readFileSync(filePath, 'utf-8')
  const lines = content.split('\n')

  for (const rk of matchingRules) {
    const rule = RULES[rk]

    // Rule kiểm tra theo file nguyên khối
    if (rule.checkFile) {
      const fileViolations = rule.checkFile(content, relPath)
      for (const v of fileViolations) {
        if (rule.severity === 'ERROR') ruleStats[rk].errors++
        else ruleStats[rk].warnings++
        ruleStats[rk].violations.push({
          file: relPath,
          line: v.line,
          text: v.text,
        })
      }
      continue
    }

    // Rule kiểm tra từng dòng
    lines.forEach((line, idx) => {
      const checkResult = rule.checkLine(line, idx, lines)
      if (checkResult) {
        const msg = typeof checkResult === 'string' ? checkResult : rule.message
        if (rule.severity === 'ERROR') ruleStats[rk].errors++
        else ruleStats[rk].warnings++
        ruleStats[rk].violations.push({
          file: relPath,
          line: idx + 1,
          text: `${msg} -> "${line.trim().slice(0, 55)}"`,
        })
      }
    })
  }
}

// ============================================================================
// REPORTING
// ============================================================================
const durationMs = performance.now() - startTime
const scanRate = durationMs > 0 ? allFilePaths.length / (durationMs / 1000) : 0

let totalErrors = 0
let totalWarnings = 0

const summaryTable = []

for (const rk of ruleKeys) {
  const stats = ruleStats[rk]
  const rule = RULES[rk]
  totalErrors += stats.errors
  totalWarnings += stats.warnings

  let statusText = `${c.green}PASS${c.reset}`
  if (stats.errors + stats.warnings > 0) {
    statusText = rule.severity === 'ERROR' ? `${c.red}FAIL${c.reset}` : `${c.yellow}FLAGGED${c.reset}`
  }

  summaryTable.push({
    'Rule ID': rk,
    Severity: rule.severity === 'ERROR' ? `${c.red}ERROR${c.reset}` : `${c.yellow}WARN${c.reset}`,
    Violations: stats.errors + stats.warnings,
    Status: statusText,
  })
}

// Định dạng JSON cho CI/CD
if (isJsonFormat) {
  const jsonReport = {
    timestamp: new Date().toISOString(),
    targetPath: targetPathFilter || 'client/src/',
    executionMode: isStrict ? 'strict' : 'reporting',
    stats: {
      durationMs: Number(durationMs.toFixed(2)),
      scanRateFilesPerSec: Number(scanRate.toFixed(1)),
      totalFilesEvaluated: allFilePaths.length,
      totalFilesRead: scannedFilesCount,
      totalErrors,
      totalWarnings,
    },
    summary: ruleKeys.map((rk) => {
      const stats = ruleStats[rk]
      const rule = RULES[rk]
      const count = stats.errors + stats.warnings
      let status = 'PASS'
      if (count > 0) {
        status = rule.severity === 'ERROR' ? 'FAIL' : 'FLAGGED'
      }
      return {
        ruleId: rk,
        severity: rule.severity,
        violationsCount: count,
        status,
      }
    }),
    violations: ruleKeys.flatMap((rk) =>
      ruleStats[rk].violations.map((v) => ({
        ruleId: rk,
        severity: RULES[rk].severity,
        file: v.file,
        line: v.line,
        message: v.text,
      }))
    ),
  }

  console.log(JSON.stringify(jsonReport, null, 2))

  if (isStrict && totalErrors > 0) {
    process.exit(1)
  }
  process.exit(0)
}

// Báo cáo giao diện Console thông thường
console.log(`\n${c.bold}BẢNG TỔNG KẾT TUÂN THỦ ${ruleKeys.length} RULES CONVENTIONS:${c.reset}`)
console.table(summaryTable)

// In chi tiết vi phạm nếu không có cờ --summary
if (!isSummaryOnly) {
  let hasDetails = false
  for (const rk of ruleKeys) {
    const stats = ruleStats[rk]
    if (stats.violations.length > 0) {
      if (!hasDetails) {
        console.log(`\n${c.bold}CHI TIẾT CÁC VỊ TRÍ VI PHẠM (DÒNG & FILE):${c.reset}`)
        hasDetails = true
      }
      const sevTag = RULES[rk].severity === 'ERROR' ? `${c.red}[ERROR]${c.reset}` : `${c.yellow}[WARN]${c.reset}`
      console.log(`\n${sevTag} ${c.bold}${rk}${c.reset} (${stats.violations.length} vị trí):`)
      stats.violations.slice(0, 10).forEach((v) => {
        console.log(`  - ${v.file}:${v.line} ${c.dim}${v.text}${c.reset}`)
      })
      if (stats.violations.length > 10) {
        console.log(`  ${c.dim}... và thêm ${stats.violations.length - 10} vị trí khác.${c.reset}`)
      }
    }
  }
}

console.log('\n' + '-'.repeat(78))
console.log(`TỔNG KẾT: ${c.red}${totalErrors} ERRORS${c.reset} | ${c.yellow}${totalWarnings} WARNINGS${c.reset} trên toàn bộ phạm vi quét.`)
console.log(`Hiệu năng: ${c.cyan}${durationMs.toFixed(2)} ms${c.reset} | Tốc độ quét: ${c.cyan}${scanRate.toFixed(1)} files/sec${c.reset} (${allFilePaths.length} files tìm thấy, ${scannedFilesCount} files đọc đĩa)`)

if (isStrict) {
  if (totalErrors > 0) {
    console.error(`\n${c.red}[FAIL] Chế độ STRICT phát hiện ${totalErrors} lỗi nghiêm trọng [ERROR]. Thoát với Exit Code 1.${c.reset}`)
    process.exit(1)
  } else {
    console.log(`\n${c.green}[PASS] Chế độ STRICT: 0 lỗi nghiêm trọng [ERROR] được phát hiện. Hợp lệ.${c.reset}`)
    process.exit(0)
  }
} else {
  console.log(`\n${c.green}[INFO] Quá trình quét hoàn tất ở chế độ Báo cáo/Đánh giá. Dùng --strict để làm chốt chặn CI/CD.${c.reset}`)
  process.exit(0)
}
