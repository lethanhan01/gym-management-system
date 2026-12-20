import { describe, expect, it } from 'vitest'
import {
  parseNewsMarkdownBlocks,
  renderSafeNewsMarkdown,
  resolveNewsCoverSrc,
} from './news-markdown'

describe('renderSafeNewsMarkdown', () => {
  it('renders headings, bold, italic, bullet lists, and paragraphs', () => {
    const input = [
      '## Tổng quan giải đấu',
      '',
      'Nội dung **nổi bật** và *chuyên sâu*.',
      '',
      '### Điểm nhấn chính',
      '- Hạng mục Open',
      '- Hạng mục Classic Physique',
    ].join('\n')

    const html = renderSafeNewsMarkdown(input)

    expect(html).toContain('<h2>Tổng quan giải đấu</h2>')
    expect(html).toContain('<h3>Điểm nhấn chính</h3>')
    expect(html).toContain('<strong>nổi bật</strong>')
    expect(html).toContain('<em>chuyên sâu</em>')
    expect(html).toContain('<ul><li>Hạng mục Open</li><li>Hạng mục Classic Physique</li></ul>')
  })

  it('strips script tags, event handlers, and dangerous URLs via DOMPurify whitelist', () => {
    const xss = [
      '<script>alert("xss")</script>',
      '<img src=x onerror=alert(1)>',
      '<a href="javascript:alert(1)">Click me</a>',
      'Đoạn văn an toàn',
    ].join('\n\n')

    const html = renderSafeNewsMarkdown(xss)

    expect(html).not.toContain('<script')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<a ')
    expect(html).not.toContain('javascript:')
    expect(html).toContain('Đoạn văn an toàn')

    const blocks = parseNewsMarkdownBlocks(xss)
    const serialized = JSON.stringify(blocks)
    expect(serialized).not.toContain('script')
    expect(serialized).not.toContain('onerror')
    expect(serialized).not.toContain('javascript:')
    expect(serialized).toContain('Đoạn văn an toàn')
  })
})

describe('resolveNewsCoverSrc', () => {
  it('returns null for empty or dangerous protocols and preserves valid HTTPS/local upload paths', () => {
    expect(resolveNewsCoverSrc(null)).toBeNull()
    expect(resolveNewsCoverSrc('')).toBeNull()
    expect(resolveNewsCoverSrc('javascript:alert(1)')).toBeNull()
    expect(resolveNewsCoverSrc('https://images.unsplash.com/photo-1')).toBe(
      'https://images.unsplash.com/photo-1'
    )
    expect(resolveNewsCoverSrc('/uploads/news/banner.jpg')).toBe('/uploads/news/banner.jpg')
  })
})
