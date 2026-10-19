/**
 * @fileoverview Domain: html-semantic (SEM-HTML-001..003)
 */

import { isTestFile, getTagBlock } from '../lib/files.mjs'

export const rules = {
  NO_RAW_INTERACTIVE_ELEMENTS: {
    id: 'NO_RAW_INTERACTIVE_ELEMENTS',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-001',
    docRef: 'SEM-HTML-001',
    severity: 'ERROR',
    description: 'Cấm sử dụng trực tiếp <button>, <a>, <form> ngoài thư mục ui/ và shared/.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_RAW_INTERACTIVE_ELEMENTS')) return null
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
    message: 'Sử dụng thẻ tương tác HTML raw thay vì UI primitives',
  },

  NO_NONSEMANTIC_TAGS: {
    id: 'NO_NONSEMANTIC_TAGS',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-002',
    docRef: 'SEM-HTML-002',
    severity: 'WARNING',
    description: 'Cấm thẻ <div>, <span>, <b>, <i>, <u> ngoài UI Primitives mà thiếu comment rogym-convention-exempt.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_NONSEMANTIC_TAGS')) return false
      return /<(?:div|span|b|i|u)[\s>]/.test(line)
    },
    message: 'Thẻ non-semantic (div/span/b/i/u) thiếu comment chú thích {/* rogym-convention-exempt: NO_NONSEMANTIC_TAGS [lý do] */}',
  },

  SEMANTIC_CLICK: {
    id: 'SEMANTIC_CLICK',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-003',
    docRef: 'SEM-HTML-003',
    severity: 'WARNING',
    description: 'Thẻ non-interactive có onClick bắt buộc phải có ARIA role tương ứng.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('SEMANTIC_CLICK')) return false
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

  NO_RAW_TABLE_ELEMENTS: {
    id: 'NO_RAW_TABLE_ELEMENTS',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-004',
    docRef: 'SEM-HTML-004',
    severity: 'ERROR',
    description: 'Cấm sử dụng trực tiếp <table>, <thead>, <tbody>, <tr>, <th>, <td> ngoài ui/ và shared/.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_RAW_TABLE_ELEMENTS')) return null
      if (/<(?:table|thead|tbody|tfoot|tr|th|td)(?:\s|>|\/|$)/.test(line)) {
        return 'Dùng thẻ bảng HTML raw thay vì UI primitive <Table>, <TableHeader>, <TableRow>, <TableCell>'
      }
      return null
    },
    message: 'Sử dụng thẻ Table HTML raw thay vì UI primitives',
  },

  NO_RAW_FORM_ELEMENTS: {
    id: 'NO_RAW_FORM_ELEMENTS',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-005',
    docRef: 'SEM-HTML-005',
    severity: 'ERROR',
    description: 'Cấm sử dụng trực tiếp <input>, <textarea>, <select>, <option> ngoài ui/ và shared/.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_RAW_FORM_ELEMENTS')) return null
      if (/<(?:input|textarea|select|option)(?:\s|>|\/|$)/.test(line)) {
        return 'Dùng thẻ Form control HTML raw thay vì UI primitive <Input>, <Textarea>, <Select>, <NumberInput>, <SelectItem>'
      }
      return null
    },
    message: 'Sử dụng thẻ Form control HTML raw thay vì UI primitives',
  },

  NO_RAW_MEDIA_ELEMENTS: {
    id: 'NO_RAW_MEDIA_ELEMENTS',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-006',
    docRef: 'SEM-HTML-006',
    severity: 'ERROR',
    description: 'Cấm sử dụng trực tiếp thẻ <img> ngoài ui/ và shared/. Dùng primitive <Image> hoặc <Avatar>.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_RAW_MEDIA_ELEMENTS')) return null
      if (/<img(?:\s|>|\/|$)/i.test(line)) {
        return 'Dùng thẻ <img /> HTML raw thay vì UI primitive <Image> hoặc <Avatar>'
      }
      return null
    },
    message: 'Sử dụng thẻ Media HTML raw thay vì UI primitive <Image> hoặc <Avatar>',
  },
}

