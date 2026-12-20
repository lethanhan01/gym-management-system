import DOMPurify from 'dompurify'

const ALLOWED_TAGS = ['h2', 'h3', 'p', 'strong', 'em', 'ul', 'li', 'br']
const LOCAL_UPLOAD_PATTERN = /^\/uploads\/news\/[a-zA-Z0-9._-]+$/

export type NewsInlineSegment =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }

export type NewsMarkdownBlock =
  | { type: 'h2'; segments: NewsInlineSegment[] }
  | { type: 'h3'; segments: NewsInlineSegment[] }
  | { type: 'paragraph'; lines: NewsInlineSegment[][] }
  | { type: 'list'; items: NewsInlineSegment[][] }

function stripUnsafeTags(raw: string): string {
  return DOMPurify.sanitize(raw, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatInlineHtml(raw: string): string {
  const escaped = escapeHtml(stripUnsafeTags(raw))
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
}

function parseInlineSegments(raw: string): NewsInlineSegment[] {
  const clean = stripUnsafeTags(raw)
  const matches = Array.from(clean.matchAll(/\*\*([^*]+)\*\*|\*([^*]+)\*/g))

  if (matches.length === 0) {
    return [{ type: 'text', text: clean }]
  }

  const state = matches.reduce<{ segments: NewsInlineSegment[]; cursor: number }>(
    (acc, match) => {
      const start = match.index ?? acc.cursor
      const before =
        start > acc.cursor
          ? [{ type: 'text' as const, text: clean.slice(acc.cursor, start) }]
          : []
      const token: NewsInlineSegment =
        match[1] !== undefined
          ? { type: 'bold', text: match[1] }
          : { type: 'italic', text: match[2] ?? '' }
      return {
        segments: [...acc.segments, ...before, token],
        cursor: start + match[0].length,
      }
    },
    { segments: [], cursor: 0 }
  )

  const trailing =
    state.cursor < clean.length
      ? [{ type: 'text' as const, text: clean.slice(state.cursor) }]
      : []

  return [...state.segments, ...trailing]
}

interface RawBlockAcc {
  readonly blocks: NewsMarkdownBlock[]
  readonly paragraphLines: NewsInlineSegment[][]
  readonly listItems: NewsInlineSegment[][]
}

function flushAcc(acc: RawBlockAcc): RawBlockAcc {
  const nextParagraph =
    acc.paragraphLines.length > 0
      ? [{ type: 'paragraph' as const, lines: acc.paragraphLines }]
      : []
  const nextList =
    acc.listItems.length > 0 ? [{ type: 'list' as const, items: acc.listItems }] : []
  return {
    blocks: [...acc.blocks, ...nextParagraph, ...nextList],
    paragraphLines: [],
    listItems: [],
  }
}

/**
 * Phân tích nội dung Markdown nhẹ thành AST bất biến an toàn để render thuần bằng React JSX
 * (không sử dụng dangerouslySetInnerHTML, loại bỏ hoàn toàn thẻ HTML/script qua DOMPurify).
 */
export function parseNewsMarkdownBlocks(markdown: string): NewsMarkdownBlock[] {
  if (!markdown || !markdown.trim()) return []

  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const reduced = lines.reduce<RawBlockAcc>(
    (acc, rawLine) => {
      const line = rawLine.trim()
      if (!line) return flushAcc(acc)

      if (line.startsWith('### ')) {
        const flushed = flushAcc(acc)
        return {
          ...flushed,
          blocks: [...flushed.blocks, { type: 'h3', segments: parseInlineSegments(line.slice(4).trim()) }],
        }
      }

      if (line.startsWith('## ')) {
        const flushed = flushAcc(acc)
        return {
          ...flushed,
          blocks: [...flushed.blocks, { type: 'h2', segments: parseInlineSegments(line.slice(3).trim()) }],
        }
      }

      if (line.startsWith('- ') || line.startsWith('* ')) {
        const flushedPara: RawBlockAcc =
          acc.paragraphLines.length > 0
            ? {
                blocks: [...acc.blocks, { type: 'paragraph', lines: acc.paragraphLines }],
                paragraphLines: [],
                listItems: acc.listItems,
              }
            : acc
        return {
          ...flushedPara,
          listItems: [...flushedPara.listItems, parseInlineSegments(line.slice(2).trim())],
        }
      }

      const flushedList: RawBlockAcc =
        acc.listItems.length > 0
          ? {
              blocks: [...acc.blocks, { type: 'list', items: acc.listItems }],
              paragraphLines: acc.paragraphLines,
              listItems: [],
            }
          : acc
      return {
        ...flushedList,
        paragraphLines: [...flushedList.paragraphLines, parseInlineSegments(line)],
      }
    },
    { blocks: [], paragraphLines: [], listItems: [] }
  )

  return flushAcc(reduced).blocks
}

function segmentsToHtml(segments: NewsInlineSegment[]): string {
  return segments
    .map((seg) => {
      const safe = escapeHtml(seg.text)
      if (seg.type === 'bold') return `<strong>${safe}</strong>`
      if (seg.type === 'italic') return `<em>${safe}</em>`
      return safe
    })
    .join('')
}

/**
 * Chuyển đổi Markdown nhẹ (##, ###, **bold**, *italic*, danh sách - , đoạn văn)
 * thành chuỗi HTML an toàn được lọc nghiêm ngặt qua DOMPurify.
 */
export function renderSafeNewsMarkdown(markdown: string): string {
  const blocks = parseNewsMarkdownBlocks(markdown)
  const rawHtml = blocks
    .map((block) => {
      if (block.type === 'h2') return `<h2>${segmentsToHtml(block.segments)}</h2>`
      if (block.type === 'h3') return `<h3>${segmentsToHtml(block.segments)}</h3>`
      if (block.type === 'list') {
        const itemsHtml = block.items.map((item) => `<li>${segmentsToHtml(item)}</li>`).join('')
        return `<ul>${itemsHtml}</ul>`
      }
      const linesHtml = block.lines.map((line) => segmentsToHtml(line)).join('<br />')
      return `<p>${linesHtml}</p>`
    })
    .join('')

  return DOMPurify.sanitize(rawHtml || formatInlineHtml(''), {
    ALLOWED_TAGS,
    ALLOWED_ATTR: [],
  })
}

/**
 * Giải phân giải URL ảnh bìa an toàn cho thẻ <img>.
 * Ghép origin của VITE_API_URL khi ảnh nằm tại /uploads/news/*.
 */
export function resolveNewsCoverSrc(url: string | null | undefined): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null

  if (LOCAL_UPLOAD_PATTERN.test(trimmed)) {
    const apiBase = import.meta.env.VITE_API_URL
    if (apiBase && /^https?:\/\//i.test(apiBase)) {
      try {
        const origin = new URL(apiBase).origin
        return `${origin}${trimmed}`
      } catch {
        return trimmed
      }
    }
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    return null
  }
  return null
}
