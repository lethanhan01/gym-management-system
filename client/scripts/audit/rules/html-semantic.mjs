/**
 * @fileoverview Domain: html-semantic (SEM-HTML-001..009)
 */

import { createRequire } from 'node:module'
import { isTestFile, getTagBlock } from '../lib/files.mjs'
import { parseExemptions } from '../lib/exemptions.mjs'

const require = createRequire(import.meta.url)
const ts = require('typescript')

const FLEX_GRID_PRIMITIVES = new Set([
  'Flex',
  'HStack',
  'VStack',
  'Grid',
  'Stack',
  'Center',
  'Wrap',
  'FilterBar',
  'SearchToolbar',
  'SegmentedControl',
  'Breadcrumb',
  'TabsList',
  'CardHeader',
  'CardFooter',
  'Button',
  'ButtonLink',
  'ButtonAnchor',
  'SubmitButton',
])

const INLINE_ELEMENTS = new Set([
  'Text',
  'Badge',
  'StatusBadge',
  'Chip',
  'span',
  'strong',
  'em',
  'small',
  'code',
  'time',
])

const BLOCK_AS_VALUES = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote', 'dt', 'dd'])
const DISPLAY_FLEX_GRID_TOKENS = new Set(['flex', 'inline-flex', 'grid', 'inline-grid'])
const DISPLAY_BLOCK_TOKENS = new Set([
  'block',
  'inline-block',
  'flex',
  'inline-flex',
  'grid',
  'inline-grid',
  'table',
  'list-item',
  'absolute',
  'fixed',
])
const BLOCK_ONLY_TEXT_UTIL_RE = /^(?:(?:sm|md|lg|xl|2xl):)?(?:mt-|mb-|my-|py-|truncate$|text-center$|text-right$|w-full$)/
const HORIZONTAL_MARGIN_RE = /^(?:(?:sm|md|lg|xl|2xl):)?(?:ml-|mr-|mx-|ms-|me-)/
const RESPONSIVE_HIDDEN_RE = /^(?:sm|md|lg|xl|2xl):hidden$/

function getJsxOpening(node) {
  if (ts.isJsxElement(node)) return node.openingElement
  if (ts.isJsxSelfClosingElement(node)) return node
  return null
}

function getJsxAttr(opening, attrName) {
  if (!opening?.attributes?.properties) return null
  for (const prop of opening.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.name.getText() === attrName) {
      return prop
    }
  }
  return null
}

function getAttrRawText(attr) {
  if (!attr?.initializer) return ''
  if (ts.isStringLiteral(attr.initializer)) return attr.initializer.text
  if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
    return attr.initializer.expression.getText()
  }
  return ''
}

function extractClassTokens(opening) {
  const clsText = getAttrRawText(getJsxAttr(opening, 'className'))
  if (!clsText) return []
  return clsText
    .split(/[\s'"`,(){}?&+]+/)
    .filter((t) => Boolean(t) && t !== ':')
}

function hasExactToken(tokens, tokenSet) {
  return tokens.some((t) => tokenSet.has(t))
}

function getEnclosingJsxElement(node) {
  let curr = node
  while (
    curr &&
    (ts.isJsxFragment(curr) ||
      ts.isJsxExpression(curr) ||
      ts.isBinaryExpression(curr) ||
      ts.isConditionalExpression(curr) ||
      ts.isParenthesizedExpression(curr) ||
      ts.isArrowFunction(curr) ||
      ts.isCallExpression(curr) ||
      ts.isReturnStatement(curr) ||
      ts.isBlock(curr))
  ) {
    // Dừng lại nếu gặp hàm top-level không nằm trong JSX expression
    if (
      (ts.isArrowFunction(curr) || ts.isBlock(curr)) &&
      curr.parent &&
      !ts.isCallExpression(curr.parent) &&
      !ts.isArrowFunction(curr.parent)
    ) {
      return null
    }
    curr = curr.parent
  }
  return curr && ts.isJsxElement(curr) ? curr : null
}

function isFlexOrGridContainer(node) {
  const jsxParent = getEnclosingJsxElement(node)
  if (!jsxParent) return false
  const opening = jsxParent.openingElement
  const tagName = opening.tagName.getText()
  if (FLEX_GRID_PRIMITIVES.has(tagName)) return true
  const tokens = extractClassTokens(opening)
  return hasExactToken(tokens, DISPLAY_FLEX_GRID_TOKENS)
}

function isInlineElementNode(node) {
  const opening = getJsxOpening(node)
  if (!opening) return false
  const tagName = opening.tagName.getText()
  if (!INLINE_ELEMENTS.has(tagName)) return false

  const tokens = extractClassTokens(opening)
  if (hasExactToken(tokens, DISPLAY_BLOCK_TOKENS)) return false

  if (tagName === 'Text') {
    const asValue = getAttrRawText(getJsxAttr(opening, 'as')).replace(/^['"]|['"]$/g, '')
    if (BLOCK_AS_VALUES.has(asValue)) return false
    if (getJsxAttr(opening, 'clamp')) return false
    if (tokens.some((t) => t.startsWith('line-clamp-'))) return false
  }
  return true
}

function findBlockOnlyUtilsOnInlineText(node) {
  const opening = getJsxOpening(node)
  if (!opening || opening.tagName.getText() !== 'Text') return []
  if (!isInlineElementNode(node)) return []
  const tokens = extractClassTokens(opening)
  return tokens.filter((t) => BLOCK_ONLY_TEXT_UTIL_RE.test(t))
}

function isMutuallyExclusiveResponsivePair(nodeA, nodeB) {
  const tokensA = extractClassTokens(getJsxOpening(nodeA))
  const tokensB = extractClassTokens(getJsxOpening(nodeB))
  const aHidden = tokensA.includes('hidden')
  const bHidden = tokensB.includes('hidden')
  const aRespHidden = tokensA.some((t) => RESPONSIVE_HIDDEN_RE.test(t))
  const bRespHidden = tokensB.some((t) => RESPONSIVE_HIDDEN_RE.test(t))
  return (aHidden && bRespHidden) || (bHidden && aRespHidden)
}

function hasHorizontalMargin(node) {
  const tokens = extractClassTokens(getJsxOpening(node))
  return tokens.some((t) => HORIZONTAL_MARGIN_RE.test(t))
}

function hasSeparatorBetween(children, idxA, idxB) {
  for (let i = idxA + 1; i < idxB; i++) {
    const mid = children[i]
    if (ts.isJsxText(mid)) {
      const raw = mid.getText()
      if (raw.trim().length > 0) return true
      if (!raw.includes('\n') && raw.length > 0) return true
    } else if (ts.isJsxExpression(mid) && mid.expression) {
      if (ts.isStringLiteral(mid.expression) || ts.isNoSubstitutionTemplateLiteral(mid.expression)) {
        if (mid.expression.text.length > 0) return true
      } else {
        // Biểu thức động nằm giữa 2 phần tử (không phải comment rỗng)
        return true
      }
    }
  }
  return false
}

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

  NO_BUTTON_ABUSE: {
    id: 'NO_BUTTON_ABUSE',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-007',
    docRef: 'SEM-HTML-007',
    severity: 'WARNING',
    description: 'Cấm lạm dụng nút bấm: dùng Button thay link navigate, dàn trải >= 3 nút trên hàng bảng, >= 2 Primary CTA trong cùng Card/form, hoặc lồng nút trong container click.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_BUTTON_ABUSE')) return null
      if (/<Button\b/.test(line)) {
        const block = getTagBlock(lines, idx, 10)
        // 1. Button onClick navigate (trừ navigate(-1))
        if (
          /onClick=\{[^}]*\bnavigate\s*\(\s*(?!-1\b)/.test(block) ||
          /onClick=\{(?:\([^)]*\)|e)\s*=>\s*navigate\s*\(\s*(?!-1\b)/.test(block)
        ) {
          return 'Dùng primitive <Button> gọi navigate() thay vì <ButtonLink to="..."> hoặc <BackButton>'
        }
        // 2. Button lồng container có onClick ở 10 dòng trước đó
        const prevBlock = lines.slice(Math.max(0, idx - 10), idx).join('\n')
        if (
          /<(?:div|span|article|section)[^>]*onClick=[^>]*>/.test(prevBlock) &&
          !/<\/(?:div|span|article|section)>/.test(prevBlock)
        ) {
          return 'Lồng primitive <Button> trực tiếp bên trong container có sự kiện onClick'
        }
        // 3. >= 3 Button trong cùng 1 khối hàng bảng
        const surroundingTr = lines.slice(Math.max(0, idx - 15), Math.min(lines.length, idx + 15)).join('\n')
        const rowMatch = surroundingTr.match(/<(?:tr|TableRow|MemberTableRow)\b[\s\S]*?<\/(?:tr|TableRow|MemberTableRow)>/i)
        if (rowMatch) {
          const buttonCount = (rowMatch[0].match(/<Button\b/g) || []).length
          if (buttonCount >= 3) {
            return 'Dàn trải >= 3 nút bấm trên cùng một hàng bảng; nên nhóm các hành động phụ vào <DropdownMenu>'
          }
        }
        // 4. >= 2 Primary CTA trong cùng Card hoặc form
        const isPrimary = /(?:variant|tone)=["']primary["']|btn-primary/.test(block)
        if (isPrimary) {
          const surroundingCard = lines.slice(Math.max(0, idx - 20), Math.min(lines.length, idx + 20)).join('\n')
          const cardMatch = surroundingCard.match(/<(?:Card|form)\b[\s\S]*?<\/(?:Card|form)>/i)
          if (cardMatch) {
            const primaryCount = (cardMatch[0].match(/(?:variant|tone)=["']primary["']|btn-primary/g) || []).length
            if (primaryCount >= 2) {
              return 'Xuất hiện >= 2 Primary CTA trong cùng một khối Card/Form; chỉ cho phép 1 Primary duy nhất'
            }
          }
        }
      }
      return null
    },
    message: 'Lạm dụng Button (navigate link / lồng click container / dàn trải hàng bảng / đa Primary CTA)',
  },

  NO_REDUNDANT_BORDER_PADDING: {
    id: 'NO_REDUNDANT_BORDER_PADDING',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-008',
    docRef: 'SEM-HTML-008',
    severity: 'WARNING',
    description: 'Cấm thẻ <div> tự style dạng card thủ công (Box-in-Box) thay vì dùng primitive <Card as="...">.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !isTestFile(rel),
    checkLine: (line, idx, lines, isExempt) => {
      if (isExempt('NO_REDUNDANT_BORDER_PADDING')) return null
      if (/<div\b/.test(line)) {
        const block = getTagBlock(lines, idx, 6)
        const hasRounded = /\brounded(?:-[a-z0-9]+)?\b/.test(block)
        const hasBorder = /\bborder(?:-[a-z0-9-]+)?\b/.test(block)
        const hasPadding = /\bp[xytblr]?-(?:[1-9]|1[0-2])\b/.test(block)
        const hasCardBg = /\bbg-(?:surface-card|card)\b/.test(block)
        if (hasRounded && hasBorder && hasPadding && hasCardBg) {
          return 'Thẻ <div> tự style card thủ công (rounded, border, padding, bg-card); dùng primitive <Card as="..."> thay thế'
        }
      }
      return null
    },
    message: 'Thẻ <div> tự style dạng card thủ công (Box-in-Box) thay vì dùng primitive <Card as="...">',
  },

  NO_INLINE_TEXT_COLLAPSE: {
    id: 'NO_INLINE_TEXT_COLLAPSE',
    domain: 'html-semantic',
    canonicalId: 'SEM-HTML-009',
    docRef: 'SEM-HTML-009',
    severity: 'ERROR',
    description:
      'Cấm đặt 2 phần tử inline (<Text>, <Badge>, ...) dính liền nhau trong block container hoặc gắn utility block (mt-*, mb-*, py-*, truncate, text-center) lên <Text> inline.',
    filter: (rel) =>
      rel.endsWith('.tsx') &&
      !rel.startsWith('src/components/ui/') &&
      !rel.startsWith('src/components/shared/') &&
      !isTestFile(rel),
    checkFile: (maskedContent, relPath, rawLines, isExempt) => {
      if (isExempt('NO_INLINE_TEXT_COLLAPSE')) return []
      const exemptions = parseExemptions(rawLines)
      if (exemptions.isAllExempt || exemptions.fileLevelRules?.has('NO_INLINE_TEXT_COLLAPSE')) {
        return []
      }

      const isLineExempt = (lineNum) => {
        const set = exemptions.get(lineNum)
        return Boolean(set && (set.has('ALL') || set.has('NO_INLINE_TEXT_COLLAPSE')))
      }

      const sourceFile = ts.createSourceFile(
        relPath,
        maskedContent,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      )
      const violations = []

      const getLineNum = (node) =>
        sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1

      const visit = (node) => {
        if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
          const enclosingJsx = getEnclosingJsxElement(node.parent)
          if (enclosingJsx && !isFlexOrGridContainer(enclosingJsx)) {
            const lineNum = getLineNum(node)
            const blockUtils = findBlockOnlyUtilsOnInlineText(node)
            if (blockUtils.length > 0 && !isLineExempt(lineNum)) {
              violations.push({
                line: lineNum,
                text: `<Text> inline dùng utility block (${blockUtils.join(', ')}) bị vô hiệu; thêm as="p" -> "${(rawLines[lineNum - 1] || '').trim().slice(0, 55)}"`,
              })
            }
          }
        }

        if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
          if (!isFlexOrGridContainer(node)) {
            const children = node.children
            let prevInlineIdx = -1

            for (let i = 0; i < children.length; i++) {
              const child = children[i]

              if (ts.isJsxText(child)) {
                const raw = child.getText()
                if (raw.trim().length > 0 || (!raw.includes('\n') && raw.length > 0)) {
                  prevInlineIdx = -1
                }
                continue
              }

              if (ts.isJsxExpression(child)) {
                if (child.expression) {
                  prevInlineIdx = -1
                }
                continue
              }

              if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
                const lineNum = getLineNum(child)

                if (isInlineElementNode(child)) {
                  if (prevInlineIdx !== -1) {
                    const prevNode = children[prevInlineIdx]
                    const separated =
                      hasSeparatorBetween(children, prevInlineIdx, i) ||
                      hasHorizontalMargin(prevNode) ||
                      hasHorizontalMargin(child) ||
                      isMutuallyExclusiveResponsivePair(prevNode, child)

                    if (!separated && !isLineExempt(lineNum)) {
                      violations.push({
                        line: lineNum,
                        text: `Hai phần tử inline đứng liền nhau trong block container dễ dính chữ; thêm as="p" hoặc {' '} -> "${(rawLines[lineNum - 1] || '').trim().slice(0, 55)}"`,
                      })
                    }
                  }
                  prevInlineIdx = i
                } else {
                  prevInlineIdx = -1
                }
              }
            }
          }
        }

        ts.forEachChild(node, visit)
      }

      visit(sourceFile)
      return violations
    },
    message: 'Phần tử <Text> inline dính chữ hoặc dùng utility block không có hiệu lực trong block container',
  },
}

