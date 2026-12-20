import { NewsCategory } from '@prisma/client'
import { NEWS_SEED_ARTICLES } from '../../scripts/data/news-seed-data'

describe('NEWS_SEED_ARTICLES dataset', () => {
  it('contains 15 unique articles spanning all 5 categories with rich content and valid HTTPS cover URLs', () => {
    expect(NEWS_SEED_ARTICLES).toHaveLength(15)

    const slugs = NEWS_SEED_ARTICLES.map((a) => a.slug)
    expect(new Set(slugs).size).toBe(15)

    const counts: Record<NewsCategory, number> = {
      fitness_news: 0,
      promotion: 0,
      gym_announcement: 0,
      training_nutrition: 0,
      event: 0,
    }

    let pinnedCount = 0

    for (const article of NEWS_SEED_ARTICLES) {
      counts[article.category] += 1
      if (article.isPinned) pinnedCount += 1

      expect(article.slug).toMatch(/^[a-z0-9-]+$/)
      expect(article.title.length).toBeGreaterThanOrEqual(10)
      expect(article.title.length).toBeLessThanOrEqual(180)
      expect(article.summary.length).toBeGreaterThanOrEqual(30)
      expect(article.summary.length).toBeLessThanOrEqual(400)
      expect(article.content.length).toBeGreaterThanOrEqual(1000)
      expect(article.content).toMatch(/(^## |\n## |\n- )/m)
      expect(article.coverImageUrl).toMatch(/^https:\/\//)
      expect(article.publishedAt).toBeInstanceOf(Date)
    }

    expect(counts).toEqual({
      fitness_news: 4,
      promotion: 3,
      gym_announcement: 3,
      training_nutrition: 3,
      event: 2,
    })
    expect(pinnedCount).toBe(2)
  })
})
