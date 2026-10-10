#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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
${c.bold}${c.cyan}RoGym Conventions Suite — Static Audit Engine (13 Rules)${c.reset}
Usage:
  node client/scripts/audit-conventions.mjs [options]

Options:
  ${c.yellow}--help, -h${c.reset}          Hiển thị tài liệu hướng dẫn và danh sách 13 rules.
  ${c.yellow}--strict${c.reset}            Thoát với Exit Code 1 nếu phát hiện vi phạm [ERROR].
  ${c.yellow}--path=<dir|file>${c.reset}   Chỉ quét các file nằm trong đường dẫn chỉ định (vd: --path=src/components/ui).
  ${c.yellow}--rule=<rule_name>${c.reset}  Chỉ quét kiểm tra 1 rule duy nhất (vd: --rule=HEX_COLOR_ONLY_IN_CSS).
  ${c.yellow}--summary${c.reset}           Chỉ hiển thị bảng tổng kết số lượng vi phạm, không in chi tiết từng dòng.

Danh sách 13 Rules Enterprise:
  1. ${c.red}[ERROR]${c.reset}   ${c.bold}HEX_COLOR_ONLY_IN_CSS${c.reset}      : Cấm rgba(), rgb(), hsl(), hsla(), color-mix() trong file CSS.
  2. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_RAW_INTERACTIVE_ELEMENTS${c.reset}: Cấm <button>, <a>, <form> raw ngoài thư mục ui/ và shared/.
  3. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_DANGEROUS_HTML${c.reset}          : Cấm dangerouslySetInnerHTML chưa kiểm soát.
  4. ${c.red}[ERROR]${c.reset}   ${c.bold}NO_UNSAFE_TARGET_BLANK${c.reset}     : Bắt buộc rel="noopener noreferrer" khi dùng target="_blank".
  5. ${c.red}[ERROR]${c.reset}   ${c.bold}FORWARD_REF_NAME${c.reset}           : Bắt buộc gán displayName khi dùng forwardRef.
  6. ${c.yellow}[WARN]${c.reset}    ${c.bold}NO_NONSEMANTIC_TAGS${c.reset}        : Cấm <div>, <span>, <b>, <i>, <u> thiếu comment exception.
  7. ${c.yellow}[WARN]${c.reset}    ${c.bold}NO_INLINE_STYLE${c.reset}             : Cấm style={{...}} inline (trừ CSS variables tone).
  8. ${c.yellow}[WARN]${c.reset}    ${c.bold}NO_UNSTABLE_KEY${c.reset}              : Cấm dùng key={index} hoặc key={i} trong JSX.
  9. ${c.yellow}[WARN]${c.reset}    ${c.bold}SEMANTIC_CLICK${c.reset}               : Thẻ non-interactive có onClick bắt buộc có ARIA role.
  10. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_TS_ANY${c.reset}                    : Cấm : any, as any, <any> lỏng lẻo.
  11. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_HARDCODED_HEX_IN_JSX${c.reset}      : Cấm hardcode mã hex tự do trong class Tailwind (bg-[#...]).
  12. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_EFFECT_FETCH${c.reset}              : Cấm gọi fetch/axios/Service trực tiếp trong useEffect.
  13. ${c.yellow}[WARN]${c.reset}   ${c.bold}NO_CONSOLE_LOG${c.reset}               : Cấm console.log còn sót lại trong mã nguồn.
`)
  process.exit(0)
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
      return /rgba?\(|hsla?\(|color-mix\(/.test(line)
    },
    message: 'Chứa hàm màu non-HEX trong CSS (cấm rgb/rgba/hsl/hsla/color-mix)',
  },
  NO_RAW_INTERACTIVE_ELEMENTS: {
    severity: 'ERROR',
    description: 'Cấm sử dụng trực tiếp <button>, <a>, <form> ngoài thư mục ui/ và shared/.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, _idx, _lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (/<button[\s>]/.test(line)) return 'Dùng thẻ <button> trần thay vì primitive <Button>'
      if (/<a\s+[^>]*href=/i.test(line)) return 'Dùng thẻ <a href> trần thay vì <ButtonLink> hoặc <ButtonAnchor>'
      if (/<form[\s>]/.test(line)) return 'Dùng thẻ <form> trần thay vì primitive <Form>'
      return false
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
        // Kiểm tra trong phạm vi thẻ (3 dòng quanh dòng hiện tại)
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
      if (content.includes('forwardRef<') || content.includes('forwardRef(')) {
        if (!content.includes('.displayName =')) {
          return [{ line: 1, text: `${path.basename(rel)} dùng forwardRef nhưng thiếu displayName` }]
        }
      }
      return []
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
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (/style=\{\{/.test(line)) {
        if (line.includes('--rogym-tone') || line.includes('exception-style')) return false
        return true
      }
      return false
    },
    message: 'Sử dụng style={{...}} inline trong JSX thay vì Tailwind utility classes',
  },
  NO_UNSTABLE_KEY: {
    severity: 'WARNING',
    description: 'Cấm dùng key={index} hoặc key={i} trong vòng lặp JSX map.',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      return /key=\{(?:index|idx|i)\}/.test(line)
    },
    message: 'Sử dụng key={index} không ổn định trong danh sách động JSX',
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
      if (/<(?:div|span|p|article|section|li)[\s][^>]*onClick=/i.test(line)) {
        const context = lines.slice(Math.max(0, idx - 1), Math.min(lines.length, idx + 2)).join(' ')
        if (!/role=["'][a-z]+["']/i.test(context)) {
          return true
        }
      }
      return false
    },
    message: 'Thẻ non-interactive có onClick nhưng thiếu ARIA role (role="button" / role="tab")',
  },
  NO_TS_ANY: {
    severity: 'WARNING',
    description: 'Cấm khai báo kiểu lỏng lẻo : any, as any, <any> trong TypeScript.',
    filter: (rel) => (rel.endsWith('.ts') || rel.endsWith('.tsx')) && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return false
      return /:\s*any\b|as\s+any\b|<any>/.test(line)
    },
    message: 'Sử dụng kiểu TypeScript lỏng lẻo (any / as any / <any>)',
  },
  NO_HARDCODED_HEX_IN_JSX: {
    severity: 'WARNING',
    description: 'Cấm hardcode mã hex tự do trong Tailwind classes (bg-[#...], text-[#...]).',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkLine: (line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      return /(?:bg|text|border|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/.test(line)
    },
    message: 'Hardcode mã màu hex tự do trong Tailwind JSX thay vì dùng semantic token (bg-card, text-primary)',
  },
  NO_EFFECT_FETCH: {
    severity: 'WARNING',
    description: 'Cấm gọi API (fetch, axios, Service) trực tiếp trong useEffect thay vì dùng TanStack Query.',
    filter: (rel) => (rel.endsWith('.tsx') || rel.endsWith('.ts')) && !isTestFile(rel),
    checkLine: (line, idx, lines) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('//') || trimmed.startsWith('{/*')) return false
      if (/(?:fetch\(|axios\.(?:get|post|put|delete)|Service\.[a-zA-Z0-9_]+\()/.test(line)) {
        // Kiểm tra xem có đang nằm trong thân useEffect không
        const before = lines.slice(Math.max(0, idx - 15), idx).join('\n')
        if (/useEffect\(\s*\(\)\s*=>/.test(before)) {
          return true
        }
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
// HELPER FUNCTIONS
// ============================================================================
function isTestFile(rel) {
  return (
    rel.includes('.test.') ||
    rel.includes('.spec.') ||
    rel.startsWith('src/test/') ||
    rel.startsWith('tests/')
  )
}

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
      arrayOfFiles.push(fullPath)
    }
  }

  return arrayOfFiles
}

// ============================================================================
// SCANNING EXECUTION
// ============================================================================
console.log('='.repeat(78))
console.log(`${c.bold}${c.cyan}RoGym Conventions Suite — Static Audit Engine (13 Rules)${c.reset}`)
console.log(`Scan Target: ${targetPathFilter ? targetPathFilter : 'client/src/'}`)
console.log(`Execution Mode: ${isStrict ? `${c.red}[STRICT (Exit 1 on Errors)]${c.reset}` : `${c.green}[REPORTING / SUMMARY]${c.reset}`}`)
if (targetRuleFilter) {
  console.log(`Active Rule Filter: ${c.yellow}${targetRuleFilter}${c.reset}`)
}
console.log('='.repeat(78))

const scanDir = targetPathFilter
  ? path.resolve(clientRoot, targetPathFilter)
  : srcRoot

const allFilePaths = fs.existsSync(scanDir)
  ? (fs.statSync(scanDir).isDirectory() ? getAllFiles(scanDir) : [scanDir])
  : []

const ruleKeys = targetRuleFilter ? [targetRuleFilter] : Object.keys(RULES)

// Kiểm tra rule hợp lệ nếu có filter
for (const rk of ruleKeys) {
  if (!RULES[rk]) {
    console.error(`[ERROR] Rule không hợp lệ: "${rk}". Dùng --help để xem danh sách 13 rules.`)
    process.exit(1)
  }
}

const ruleStats = {}
for (const rk of ruleKeys) {
  ruleStats[rk] = {
    errors: 0,
    warnings: 0,
    violations: [],
  }
}

for (const filePath of allFilePaths) {
  const relPath = path.relative(clientRoot, filePath).replace(/\\/g, '/')
  const content = fs.readFileSync(filePath, 'utf-8')
  const lines = content.split('\n')

  for (const rk of ruleKeys) {
    const rule = RULES[rk]
    if (!rule.filter(relPath)) continue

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
let totalErrors = 0
let totalWarnings = 0

const summaryTable = []

for (const rk of ruleKeys) {
  const stats = ruleStats[rk]
  const rule = RULES[rk]
  totalErrors += stats.errors
  totalWarnings += stats.warnings

  summaryTable.push({
    'Rule ID': rk,
    Severity: rule.severity === 'ERROR' ? `${c.red}ERROR${c.reset}` : `${c.yellow}WARN${c.reset}`,
    Violations: stats.errors + stats.warnings,
    Status: stats.errors + stats.warnings === 0 ? `${c.green}PASS${c.reset}` : (rule.severity === 'ERROR' ? `${c.red}FAIL${c.reset}` : `${c.yellow}FLAGGED${c.reset}`),
  })
}

console.log(`\n${c.bold}BẢNG TỔNG KẾT TUÂN THỦ 13 RULES CONVENTIONS:${c.reset}`)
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
