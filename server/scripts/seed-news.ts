import { NewsStatus, PrismaClient } from '@prisma/client'
import { NEWS_SEED_ARTICLES } from './data/news-seed-data'

async function main(): Promise<void> {
  const prisma = new PrismaClient()

  try {
    let created = 0
    let updated = 0

    for (const article of NEWS_SEED_ARTICLES) {
      const existing = await prisma.newsArticle.findUnique({
        where: { slug: article.slug },
        select: { newsId: true },
      })

      await prisma.newsArticle.upsert({
        where: { slug: article.slug },
        create: {
          slug: article.slug,
          title: article.title,
          summary: article.summary,
          content: article.content,
          category: article.category,
          status: NewsStatus.published,
          isPinned: article.isPinned,
          coverImageUrl: article.coverImageUrl,
          publishedAt: article.publishedAt,
          // Đánh dấu đã gửi LINE sẵn để tránh spam khi nạp dữ liệu mẫu
          lineNotifiedAt: article.publishedAt,
          deletedAt: null,
        },
        update: {
          title: article.title,
          summary: article.summary,
          content: article.content,
          category: article.category,
          status: NewsStatus.published,
          isPinned: article.isPinned,
          coverImageUrl: article.coverImageUrl,
          publishedAt: article.publishedAt,
          deletedAt: null,
        },
      })

      if (existing) {
        updated += 1
      } else {
        created += 1
      }
    }

    // eslint-disable-next-line no-console
    console.log(
      `[news:seed] completed: total=${NEWS_SEED_ARTICLES.length}, created=${created}, updated=${updated}`
    )
  } finally {
    await prisma.$disconnect()
  }
}

void main().catch((error: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[news:seed] failed:', error)
  process.exitCode = 1
})
