import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientRoot = path.resolve(__dirname, '..')

const args = process.argv.slice(2)
const stepArg = args.find((a) => a.startsWith('--step='))?.split('=')[1] || args[args.indexOf('--step') + 1] || 'all'
const isAll = args.includes('--all') || stepArg === 'all'

console.log('='.repeat(75))
console.log('RoGym Conventions Suite - Batch 3 Automated 4-Dimension Verification')
console.log(`Target Phase: ${isAll ? 'ALL (Comprehensive Gate 3)' : `Step ${stepArg}`}`)
console.log('='.repeat(75))

const FILES_CONFIG = {
  'doc-04': {
    relPath: 'docs/04-component-patterns.md',
    fullPath: path.join(clientRoot, 'docs', '04-component-patterns.md'),
    minLines: 450,
    steps: ['3.1', 'all'],
    requiredHeadings: [
      '# Chuyên Đề 04: React Component Design Patterns Nâng Cao',
      'Compound Components',
      'Container / Presentational',
      'Multi-level Error Boundaries',
      'Polymorphic Component',
      'Controlled vs Uncontrolled',
    ],
  },
  'doc-05': {
    relPath: 'docs/05-forms-and-validation.md',
    fullPath: path.join(clientRoot, 'docs', '05-forms-and-validation.md'),
    minLines: 450,
    steps: ['3.2', 'all'],
    requiredHeadings: [
      '# Chuyên Đề 05: Kiến Trúc Form & Validation Doanh Nghiệp',
      'Form.tsx',
      'FormField',
      'SubmitButton',
      'preventEnterSubmit',
      'Tầng 2',
    ],
  },
  'doc-06': {
    relPath: 'docs/06-styling-and-design-tokens.md',
    fullPath: path.join(clientRoot, 'docs', '06-styling-and-design-tokens.md'),
    minLines: 450,
    steps: ['3.3', 'all'],
    requiredHeadings: [
      '# Chuyên Đề 06: Styling, Design Tokens 100% HEX & Mobile-First',
      '100% HEX',
      '--rogym-',
      'BEM',
      'Mobile-First',
    ],
  },
  'doc-07': {
    relPath: 'docs/07-testing-and-quality-assurance.md',
    fullPath: path.join(clientRoot, 'docs', '07-testing-and-quality-assurance.md'),
    minLines: 450,
    steps: ['3.4', 'all'],
    requiredHeadings: [
      '# Chuyên Đề 07: Chiến Lược Kiểm Thử & Đảm Bảo Chất Lượng (QA)',
      'Vitest',
      'Accessible Queries',
      'Mocking',
      'Definition of Done',
    ],
  },
  'audit-script': {
    relPath: 'scripts/audit-conventions.mjs',
    fullPath: path.join(clientRoot, 'scripts', 'audit-conventions.mjs'),
    minLines: 250,
    steps: ['3.5', 'all'],
    requiredHeadings: [
      'NO_RAW_INTERACTIVE_ELEMENTS',
      'NO_NONSEMANTIC_TAGS',
      'HEX_COLOR_ONLY_IN_CSS',
      'NO_INLINE_STYLE',
      'NO_UNSTABLE_KEY',
      'SEMANTIC_CLICK',
      'NO_TS_ANY',
      'NO_RAW_COLORS_IN_JSX',
      'NO_EFFECT_FETCH',
      'FORWARD_REF_NAME',
      'NO_CONSOLE_LOG',
      'NO_DANGEROUS_HTML',
      'NO_UNSAFE_TARGET_BLANK',
    ],
  },
}

let totalErrors = 0
const reportTable = []

// Lấy danh sách files cần kiểm tra theo step hiện tại
const targetKeys = Object.keys(FILES_CONFIG).filter((k) => {
  const cfg = FILES_CONFIG[k]
  if (isAll) {
    return cfg.steps.includes('all')
  }
  return cfg.steps.includes(stepArg)
})

if (targetKeys.length === 0) {
  console.error(`[ERROR] Không tìm thấy cấu hình cho step: "${stepArg}". Các giá trị hợp lệ: 3.1, 3.2, 3.3, 3.4, 3.5, all`)
  process.exit(1)
}

for (const key of targetKeys) {
  const cfg = FILES_CONFIG[key]
  const relFile = cfg.relPath
  const fullPath = cfg.fullPath

  const fileIssues = []

  // Chiều 1: Kiểm tra tồn tại & độ dài dòng
  if (!fs.existsSync(fullPath)) {
    fileIssues.push('File không tồn tại')
    totalErrors++
    reportTable.push({
      file: relFile,
      lines: 0,
      links: 'N/A',
      antiPatterns: 'N/A',
      status: 'FAIL',
      issues: fileIssues.join('; '),
    })
    continue
  }

  const content = fs.readFileSync(fullPath, 'utf-8')
  const lines = content.split('\n')
  const lineCount = lines.length

  if (lineCount < cfg.minLines) {
    fileIssues.push(`Số dòng (${lineCount}) < tối thiểu quy định (${cfg.minLines})`)
    totalErrors++
  }

  // Kiểm tra các đề mục / token bắt buộc
  for (const h of cfg.requiredHeadings) {
    if (!content.includes(h)) {
      fileIssues.push(`Thiếu đề mục/token bắt buộc: "${h}"`)
      totalErrors++
    }
  }

  // Nếu là file script js/mjs, bỏ qua kiểm tra Markdown links
  const isMarkdown = fullPath.endsWith('.md')
  let brokenLinksCount = 0
  let antiPatternCount = 0

  if (isMarkdown) {
    // Chiều 2: Kiểm tra liên kết tương đối (Relative Markdown Links)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
    let linkMatches

    while ((linkMatches = linkRegex.exec(content)) !== null) {
      const rawTarget = linkMatches[2].trim()

      // Bỏ qua external http/https/mailto hoặc anchor trong trang (#...)
      if (rawTarget.startsWith('http://') || rawTarget.startsWith('https://') || rawTarget.startsWith('mailto:') || rawTarget.startsWith('#')) {
        continue
      }

      // Tách anchor nếu có (ví dụ: ./foo.md#heading)
      const targetPathOnly = rawTarget.split('#')[0]
      if (!targetPathOnly) continue

      const resolvedTarget = path.resolve(path.dirname(fullPath), targetPathOnly)
      if (!fs.existsSync(resolvedTarget)) {
        brokenLinksCount++
        fileIssues.push(`Link gãy: "${rawTarget}" -> "${path.relative(clientRoot, resolvedTarget)}"`)
        totalErrors++
      }
    }

    // Chiều 3: Rà soát Anti-patterns trong code blocks ví dụ
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g
    let match

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const lang = match[1]?.toLowerCase()
      const code = match[2]

      if (lang === 'css') {
        const nonHexMatches = /rgba?\(|hsla?\(|color-mix\(/.test(code)
        if (nonHexMatches) {
          const cssLines = code.split('\n')
          cssLines.forEach((cline) => {
            if (/rgba?\(|hsla?\(|color-mix\(/.test(cline) && !cline.includes('❌') && !cline.includes("Don't") && !cline.includes('CẤM')) {
              antiPatternCount++
              fileIssues.push(`CSS chứa màu non-HEX: "${cline.trim()}"`)
              totalErrors++
            }
          })
        }
      }

      if (lang === 'tsx' || lang === 'jsx') {
        const codeLines = code.split('\n')
        const isHighLevelExample = /(?:Page|Card|Form|Table|Modal|Drawer|Filter|Toolbar|List|Widget|Tabs|Register|Booking)/i.test(code)

        if (isHighLevelExample) {
          const isNegativeBlock = code.includes('❌') || code.includes("DON'T") || code.includes('Anti-Pattern') || code.includes('Anti-pattern')
          if (isNegativeBlock) {
            continue
          }

          codeLines.forEach((cline, idx) => {
            const isComment = cline.trim().startsWith('//') || cline.trim().startsWith('{/*')
            const isNegativeExample = cline.includes('❌') || cline.includes("Don't") || cline.includes('CẤM') || cline.includes('Bị Cấm')
            if (isComment || isNegativeExample) return

            // Cấm <button> trần
            if (/<button[\s>]/.test(cline)) {
              antiPatternCount++
              fileIssues.push(`Dòng ${idx + 1}: Dùng thẻ <button> trần trong code block ví dụ`)
              totalErrors++
            }
            // Cấm <form> trần
            if (/<form[\s>]/.test(cline) && !fullPath.includes('Form.tsx')) {
              antiPatternCount++
              fileIssues.push(`Dòng ${idx + 1}: Dùng thẻ <form> trần thay vì primitive <Form>`)
              totalErrors++
            }
            // Cấm <div> hoặc <span> trần không có comment exception
            const hasExemptionComment = cline.includes('exception-nonsemantic') || cline.includes('rogym-convention-exempt')
            if ((/<div[\s>]/.test(cline) || /<span[\s>]/.test(cline)) && !hasExemptionComment) {
              const prevLine = idx > 0 ? codeLines[idx - 1] : ''
              const prevHasExemption = prevLine.includes('exception-nonsemantic') || prevLine.includes('rogym-convention-exempt')
              if (!prevHasExemption) {
                antiPatternCount++
                fileIssues.push(`Dòng ${idx + 1}: Dùng <div>/<span> thiếu comment exception: "${cline.trim().slice(0, 45)}"`)
                totalErrors++
              }
            }
            // Cấm unstable key: key={index}, key={idx}, key={i}
            if (/key=\{(?:index|idx|i)\}/.test(cline)) {
              antiPatternCount++
              fileIssues.push(`Dòng ${idx + 1}: Dùng unstable key (key={index/idx/i}) trong code block ví dụ`)
              totalErrors++
            }
            // Cấm console.log
            if (/console\.log\(/.test(cline)) {
              antiPatternCount++
              fileIssues.push(`Dòng ${idx + 1}: Chứa console.log trong code block ví dụ`)
              totalErrors++
            }
            // Cấm as any lỏng lẻo
            if (/\bas\s+any\b/.test(cline)) {
              antiPatternCount++
              fileIssues.push(`Dòng ${idx + 1}: Ép kiểu "as any" lỏng lẻo trong code block ví dụ`)
              totalErrors++
            }
            // Cấm import default đối với các service chỉ xuất named export
            if (/(?:import\s+memberService\s+from|import\s+trainingSessionService\s+from)/.test(cline)) {
              antiPatternCount++
              fileIssues.push(`Dòng ${idx + 1}: Import default sai quy cách cho service chỉ có named export`)
              totalErrors++
            }
          })
        }
      }
    }

    // Chiều 4: Đối soát Query Keys thực tế
    const qkRegex = /queryKeys\.([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)/g
    let qkMatch
    const knownQueryKeys = {
      packages: ['all', 'active', 'list', 'detail'],
      trainers: ['all', 'available'],
      subscription: ['all', 'member'],
    }

    while ((qkMatch = qkRegex.exec(content)) !== null) {
      const domain = qkMatch[1]
      const method = qkMatch[2]
      if (!knownQueryKeys[domain] || !knownQueryKeys[domain].includes(method)) {
        fileIssues.push(`Query key "queryKeys.${domain}.${method}" không khớp với client/src/lib/query-keys.ts thực tế!`)
        totalErrors++
      }
    }
  }

  reportTable.push({
    file: relFile,
    lines: `${lineCount} (min ${cfg.minLines})`,
    links: !isMarkdown ? 'N/A' : (brokenLinksCount === 0 ? 'VALID' : `${brokenLinksCount} BROKEN`),
    antiPatterns: !isMarkdown ? 'N/A' : (antiPatternCount === 0 ? 'CLEAN' : `${antiPatternCount} DETECTED`),
    status: fileIssues.length === 0 ? 'PASS' : 'FAIL',
    issues: fileIssues.length === 0 ? 'Tất cả tiêu chí đạt chuẩn' : fileIssues.slice(0, 3).join('; '),
  })
}

console.table(reportTable)

if (totalErrors === 0) {
  console.log(`\n[SUCCESS] Kiểm tra Sub-phase ${stepArg} HOÀN TẤT VỚI KẾT QUẢ ĐẠT (0 lỗi vi phạm).`)
  console.log('Sẵn sàng cho điểm dừng nghiệm thu Checkpoint Gate.')
  process.exit(0)
} else {
  console.error(`\n[FAIL] Phát hiện ${totalErrors} lỗi/vi phạm trong tài liệu Sub-phase ${stepArg}. Vui lòng kiểm tra lại.`)
  process.exit(1)
}
