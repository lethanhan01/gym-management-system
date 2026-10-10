import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientRoot = path.resolve(__dirname, '..')
const repoRoot = path.resolve(clientRoot, '..')

const args = process.argv.slice(2)
const stepArg = args.find((a) => a.startsWith('--step='))?.split('=')[1] || args[args.indexOf('--step') + 1] || 'all'
const isAll = args.includes('--all') || stepArg === 'all'

console.log('='.repeat(75))
console.log('RoGym Conventions Suite - Batch 2 Automated 4-Dimension Verification')
console.log(`Target Phase: ${isAll ? 'ALL (Comprehensive Gate 2)' : `Step ${stepArg}`}`)
console.log('='.repeat(75))

const FILES_CONFIG = {
  'portal': {
    relPath: 'FRONTEND_CONVENTIONS.md',
    fullPath: path.join(clientRoot, 'FRONTEND_CONVENTIONS.md'),
    minLines: 220,
    steps: ['2.1', 'all'],
    requiredHeadings: [
      '# Quy Chuẩn Lập Trình Frontend Doanh Nghiệp (RoGym Frontend Conventions)',
      'Tuyên Ngôn 4 Trụ Cột Kỹ Thuật',
      'Tháp Phân Tầng Ngữ Nghĩa (Semantic Hierarchy & Boundaries)',
      /(?:Ma Trận 16|Ma Trận 19) Tiêu Chuẩn Doanh Nghiệp/,
      'Quick Checklist 10 Điều Cần Nhớ Trước Khi Mở PR',
    ],
  },
  'docs-index': {
    relPath: 'docs/README.md',
    fullPath: path.join(clientRoot, 'docs', 'README.md'),
    minLines: 120,
    steps: ['2.1', 'all'],
    requiredHeadings: [
      '# Bản Đồ Tài Liệu & Lộ Trình Đọc Bộ Quy Chuẩn RoGym Frontend',
      'Sitemaps Toàn Bộ Hệ Thống Tài Liệu Quy Chuẩn',
      '3 Lộ Trình Đọc Tài Liệu Theo Vai Trò',
    ],
  },
  'doc-01': {
    relPath: 'docs/01-architecture-and-structure.md',
    fullPath: path.join(clientRoot, 'docs', '01-architecture-and-structure.md'),
    minLines: 350,
    steps: ['2.2', 'all'],
    requiredHeadings: [
      '# Chuyên Đề 01: Kiến Trúc Ứng Dụng & Cấu Trúc Thư Mục',
      'Bản Đồ Thư Mục Toàn Diện `client/src/`',
      'Quy Tắc Co-location Theo Bulletproof React',
      'Quy Tắc Thăng Cấp (Rule of Three)',
      'Component Anatomy Chuẩn Mực',
    ],
  },
  'doc-02': {
    relPath: 'docs/02-state-management.md',
    fullPath: path.join(clientRoot, 'docs', '02-state-management.md'),
    minLines: 350,
    steps: ['2.3', 'all'],
    requiredHeadings: [
      '# Chuyên Đề 02: Quản Lý Trạng Thái 4 Lớp (State Management)',
      'Mô Hình Phân Tầng State 4 Lớp',
      'Nguyên Tắc Vàng: "Compute, Don\'t Duplicate" (Derived State)',
      'State Decision Tree',
    ],
  },
  'doc-03-part1': {
    relPath: 'docs/03-coding-standards.md',
    fullPath: path.join(clientRoot, 'docs', '03-coding-standards.md'),
    minLines: 400,
    steps: ['2.4a'],
    requiredHeadings: [
      /# Chuyên Đề 03: (?:16|19) Tiêu Chuẩn Coding Standards Doanh Nghiệp/,
      'Tiêu chuẩn 1',
      'Tiêu chuẩn 2',
      'Tiêu chuẩn 3',
      'Tiêu chuẩn 4',
      'Tiêu chuẩn 5',
      'Tiêu chuẩn 6',
      'Tiêu chuẩn 7',
      'Tiêu chuẩn 8',
    ],
  },
  'doc-03-full': {
    relPath: 'docs/03-coding-standards.md',
    fullPath: path.join(clientRoot, 'docs', '03-coding-standards.md'),
    minLines: 850,
    steps: ['2.4b', 'all'],
    requiredHeadings: [
      /# Chuyên Đề 03: (?:16|19) Tiêu Chuẩn Coding Standards Doanh Nghiệp/,
      'Tiêu chuẩn 1',
      'Tiêu chuẩn 8',
      'Tiêu chuẩn 9',
      'Tiêu chuẩn 16',
      'Bảng Ánh Xạ Toàn Diện 1-1',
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
  console.error(`[ERROR] Không tìm thấy cấu hình cho step: "${stepArg}". Các giá trị hợp lệ: 2.1, 2.2, 2.3, 2.4a, 2.4b, all`)
  process.exit(1)
}

for (const key of targetKeys) {
  const cfg = FILES_CONFIG[key]
  const relFile = cfg.relPath
  const fullPath = cfg.fullPath

  let fileStatus = 'PASS'
  const fileIssues = []

  // Chiều 1: Kiểm tra tồn tại & độ dài dòng
  if (!fs.existsSync(fullPath)) {
    fileStatus = 'FAIL'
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
    fileStatus = 'FAIL'
    fileIssues.push(`Số dòng (${lineCount}) < tối thiểu quy định (${cfg.minLines})`)
    totalErrors++
  }

  // Kiểm tra các đề mục bắt buộc
  for (const h of cfg.requiredHeadings) {
    const isMatched = h instanceof RegExp ? h.test(content) : content.includes(h)
    if (!isMatched) {
      fileStatus = 'FAIL'
      fileIssues.push(`Thiếu đề mục bắt buộc: "${h}"`)
      totalErrors++
    }
  }

  // Chiều 2: Kiểm tra liên kết tương đối (Relative Markdown Links)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
  let linkMatches
  let brokenLinksCount = 0

  while ((linkMatches = linkRegex.exec(content)) !== null) {
    const rawTarget = linkMatches[2].trim()

    // Bỏ qua external http/https/mailto hoặc anchor trong trang (#...)
    if (rawTarget.startsWith('http://') || rawTarget.startsWith('https://') || rawTarget.startsWith('mailto:') || rawTarget.startsWith('#')) {
      continue
    }

    // Tách anchor nếu có (ví dụ: ./foo.md#heading)
    const targetPathOnly = rawTarget.split('#')[0]
    if (!targetPathOnly) continue // Chỉ có anchor nội bộ

    const resolvedTarget = path.resolve(path.dirname(fullPath), targetPathOnly)
    if (!fs.existsSync(resolvedTarget)) {
      brokenLinksCount++
      fileIssues.push(`Link gãy: "${rawTarget}" ➔ Không tìm thấy ${path.relative(repoRoot, resolvedTarget)}`)
      totalErrors++
    }
  }

  // Chiều 3: Quét Anti-Patterns trong Code Blocks
  // Trích xuất các block ```tsx, ```jsx, ```html, ```css
  const codeBlockRegex = /```(tsx|jsx|css|html)\n([\s\S]*?)```/g
  let blockMatch
  let antiPatternCount = 0

  while ((blockMatch = codeBlockRegex.exec(content)) !== null) {
    const lang = blockMatch[1]
    const code = blockMatch[2]

    if (lang === 'css') {
      // Cấm rgba, hsla, color-mix trong code block ví dụ CSS
      const nonHexMatches = code.match(/rgba?\(|hsla?\(|color-mix\(/g)
      if (nonHexMatches) {
        // Cho phép nếu nằm trong dòng bình luận có từ khóa "Don't" hoặc "Tránh" hoặc "// ❌"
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
      // Kiểm tra xem đây có phải là ví dụ High-level/Page hay không
      const isHighLevelExample = /(?:Page|Card|Form|Table|Modal|Drawer|Filter|Toolbar|List|Widget)/i.test(code)

      if (isHighLevelExample) {
        // Nếu toàn bộ block là ví dụ Anti-pattern / Don't được chú thích rõ ràng
        const isNegativeBlock = code.includes('❌') || code.includes("DON'T") || code.includes('Anti-Pattern') || code.includes('Anti-pattern')
        if (isNegativeBlock) {
          continue
        }

        // Cấm thẻ <button>, <a> native trần ngoài comment Don't
        codeLines.forEach((cline, idx) => {
          const isComment = cline.trim().startsWith('//') || cline.trim().startsWith('{/*')
          const isNegativeExample = cline.includes('❌') || cline.includes("Don't") || cline.includes('CẤM') || cline.includes('Bị Cấm')
          if (isComment || isNegativeExample) return

          // Kiểm tra <button> trần
          if (/<button[\s>]/.test(cline)) {
            antiPatternCount++
            fileIssues.push(`Dòng ${idx + 1}: Dùng thẻ <button> trần trong code block ví dụ`)
            totalErrors++
          }
          // Kiểm tra <form> trần
          if (/<form[\s>]/.test(cline) && !fullPath.includes('Form.tsx')) {
            antiPatternCount++
            fileIssues.push(`Dòng ${idx + 1}: Dùng thẻ <form> trần thay vì primitive <Form>`)
            totalErrors++
          }
          // Kiểm tra <div> hoặc <span> trần không có comment exception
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
        })
      }
    }
  }

  // Chiều 4: Đối soát Query Keys thực tế
  const qkRegex = /queryKeys\.([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)/g
  let qkMatch
  const knownQueryKeys = {
    packages: ['all', 'active', 'list', 'detail'],
    trainers: ['all', 'available', 'detail'],
    subscription: ['all', 'member', 'current'],
    members: ['all', 'profile', 'list'],
    analytics: ['all', 'revenue', 'attendance'],
    classes: ['all', 'schedule', 'detail'],
    attendance: ['all', 'today', 'history'],
    notifications: ['all', 'unread', 'list'],
    feedback: ['all', 'list', 'detail'],
    ptBookings: ['all', 'upcoming', 'history', 'detail'],
  }

  while ((qkMatch = qkRegex.exec(content)) !== null) {
    const domain = qkMatch[1]
    const method = qkMatch[2]
    if (!knownQueryKeys[domain] || !knownQueryKeys[domain].includes(method)) {
      fileIssues.push(`Query key "queryKeys.${domain}.${method}" không khớp với client/src/lib/query-keys.ts thực tế!`)
      totalErrors++
    }
  }

  reportTable.push({
    file: relFile,
    lines: `${lineCount} (min ${cfg.minLines})`,
    links: brokenLinksCount === 0 ? 'VALID' : `${brokenLinksCount} BROKEN`,
    antiPatterns: antiPatternCount === 0 ? 'CLEAN' : `${antiPatternCount} DETECTED`,
    status: fileIssues.length === 0 ? 'PASS' : 'FAIL',
    issues: fileIssues.length === 0 ? 'Tất cả tiêu chí 4 chiều đạt chuẩn' : fileIssues.slice(0, 3).join('; '),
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
