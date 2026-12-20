import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import i18n from '@/lib/i18n'
import type { NewsArticle } from '@/types/news'
import { NewsCard } from './NewsCard'

function makeArticle(overrides: Partial<NewsArticle> = {}): NewsArticle {
  return {
    newsId: '1',
    slug: 'training-nutrition-guide',
    title: 'Hướng dẫn tập luyện & dinh dưỡng chuẩn khoa học',
    summary: 'Tóm tắt ngắn cho bài viết nổi bật.',
    content: 'Nội dung chi tiết.',
    category: 'training_nutrition',
    status: 'published',
    isPinned: true,
    coverImageUrl: null,
    coverFileId: null,
    publishedAt: '2026-12-18T02:00:00.000Z',
    lineNotifiedAt: null,
    createdAt: '2026-12-18T02:00:00.000Z',
    updatedAt: '2026-12-18T02:00:00.000Z',
    ...overrides,
  }
}

describe('NewsCard', () => {
  beforeEach(async () => {
    localStorage.setItem('gym-locale', 'ja')
    await i18n.changeLanguage('ja')
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    localStorage.setItem('gym-locale', 'vi')
    await i18n.changeLanguage('vi')
  })

  it('renders pinned badge icon in the dedicated leftIcon slot as a flex sibling of text', () => {
    render(
      <MemoryRouter>
        <NewsCard article={makeArticle({ isPinned: true })} />
      </MemoryRouter>
    )

    const pinnedText = screen.getByText('注目')
    const pinnedBadge = pinnedText.parentElement
    const categoryBadge = screen.getByText('トレーニング＆栄養').parentElement

    // Icon phải nằm trong slot BadgeIcon cùng cấp với BadgeText, không nằm bên trong BadgeText
    expect(pinnedText.querySelector('svg')).toBeNull()
    expect(pinnedBadge?.querySelector('svg')).toBeInTheDocument()
    expect(pinnedBadge).toHaveClass('inline-flex', 'items-center', 'whitespace-nowrap')
    expect(categoryBadge).toHaveClass('whitespace-nowrap')
  })

  it('omits pinned badge when article is not pinned and keeps date single-line', () => {
    render(
      <MemoryRouter>
        <NewsCard article={makeArticle({ isPinned: false })} />
      </MemoryRouter>
    )

    expect(screen.queryByText('注目')).not.toBeInTheDocument()
    const timeEl = screen.getByText(/\d{2}\/\d{2}\/\d{4}|\d{4}\/\d{2}\/\d{2}/)
    expect(timeEl).toHaveClass('whitespace-nowrap')
  })
})
