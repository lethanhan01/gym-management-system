/**
 * @fileoverview Domain: architecture (STD-SIZE-001, STD-CLEAN-001, STD-TS-001)
 */

import path from 'node:path'
import { isTestFile } from '../lib/files.mjs'
import { parseExemptions } from '../lib/exemptions.mjs'

export const rules = {
  FILE_SIZE_LIMIT: {
    id: 'FILE_SIZE_LIMIT',
    domain: 'architecture',
    canonicalId: 'STD-SIZE-001',
    docRef: 'SEM-ARCH-001',
    severity: 'WARNING',
    description: 'Component .tsx không nên vượt quá 250 dòng vật lý (Single Responsibility Principle).',
    filter: (rel) => rel.endsWith('.tsx') && !isTestFile(rel),
    checkFile: (content, rel, lines, isExempt) => {
      if (isExempt('FILE_SIZE_LIMIT')) return []
      if (lines.length > 250) {
        return [
          {
            line: 251,
            text: `File "${path.basename(rel)}" có ${lines.length} dòng vật lý, vượt quá giới hạn 250 dòng (Single Responsibility Principle)`,
          },
        ]
      }
      return []
    },
    message: 'File .tsx vượt quá giới hạn 250 dòng vật lý',
  },

  NO_CONSOLE_LOG: {
    id: 'NO_CONSOLE_LOG',
    domain: 'architecture',
    canonicalId: 'STD-CLEAN-001',
    docRef: 'SEM-ARCH-002',
    severity: 'WARNING',
    description: 'Cấm lệnh console.log còn sót lại trong mã nguồn.',
    filter: (rel) =>
      (rel.endsWith('.ts') || rel.endsWith('.tsx') || rel.endsWith('.js') || rel.endsWith('.mjs')) &&
      !isTestFile(rel) &&
      !rel.startsWith('scripts/'),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_CONSOLE_LOG')) return false
      return /console\.log\(/.test(line)
    },
    message: 'Lệnh console.log còn sót lại trong mã nguồn',
  },

  NO_TS_ANY: {
    id: 'NO_TS_ANY',
    domain: 'architecture',
    canonicalId: 'STD-TS-001',
    docRef: 'SEM-ARCH-003',
    severity: 'WARNING',
    description: 'Cấm khai báo kiểu lỏng lẻo : any, as any, <any>, Record<..., any>, Promise<any> trong TypeScript.',
    filter: (rel) => (rel.endsWith('.ts') || rel.endsWith('.tsx')) && !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_TS_ANY')) return false
      let codeOnly = line
      const commentIdx = codeOnly.indexOf('//')
      if (commentIdx !== -1) {
        codeOnly = codeOnly.slice(0, commentIdx)
      }
      const hasDirectAny = /:\s*any(?:\[\]|\b)|as\s+any(?:\[\]|\b)|<any>/.test(codeOnly)
      const hasGenericAny = /(?:Promise|Array)<any>|(?:Record|Map)<[^>]*,\s*any>/.test(codeOnly)
      return hasDirectAny || hasGenericAny
    },
    message: 'Sử dụng kiểu TypeScript lỏng lẻo (any / as any / <any> / Promise<any> / Record<..., any>)',
  },

  EXEMPTION_EXPIRED: {
    id: 'EXEMPTION_EXPIRED',
    domain: 'architecture',
    canonicalId: 'SEM-GOV-001',
    docRef: 'SEM-GOV-001',
    severity: 'WARNING',
    description: 'Comment ngoại lệ có cú pháp until: YYYY-MM-DD đã quá hạn so với ngày quét hiện tại.',
    filter: (rel) =>
      (rel.endsWith('.ts') || rel.endsWith('.tsx') || rel.endsWith('.css') || rel.endsWith('.js') || rel.endsWith('.mjs')) &&
      !isTestFile(rel),
    checkFile: (content, rel, rawLines, isExempt) => {
      if (isExempt('EXEMPTION_EXPIRED')) return []
      const exemptions = parseExemptions(rawLines)
      const todayISO = new Date().toISOString().slice(0, 10)
      const violations = []

      for (const item of exemptions.list) {
        if (item.untilDate && item.untilDate < todayISO) {
          violations.push({
            line: item.line,
            text: `Ngoại lệ cho [${item.rules.join(', ')}] đã quá hạn vào ngày ${item.untilDate} (hôm nay: ${todayISO}). Cần xử lý dứt điểm hoặc gia hạn.`,
          })
        }
      }

      return violations
    },
    message: 'Ngoại lệ rogym-convention-exempt đã quá hạn thời gian cho phép (until: YYYY-MM-DD)',
  },
}
