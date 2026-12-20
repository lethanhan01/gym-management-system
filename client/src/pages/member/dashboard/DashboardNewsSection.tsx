import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Newspaper } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Box, Flex, Grid, PageEmptyState, PageErrorState, PageSkeleton, VStack } from '@/components/ui/layout'
import { Heading } from '@/components/ui/typography'
import { NewsCard } from '@/components/news/NewsCard'
import { getNewsCategoryLabelKey, NEWS_CATEGORIES } from '@/components/news/news-labels'
import { useNewsFeedQuery } from '@/hooks/queries/useNews'
import type { NewsCategory } from '@/types/news'

type CategoryFilter = 'all' | NewsCategory

export function DashboardNewsSection() {
  const { t } = useTranslation('common')
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all')

  const { data, isLoading, isError, refetch } = useNewsFeedQuery({
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    page: 1,
    pageSize: 3,
  })

  const articles = data?.data ?? []

  // Lần tải đầu (tab "all"): skeleton toàn card để đồng bộ với các card khác
  if (isLoading && selectedCategory === 'all') {
    return (
      <Card as="section" padding="lg" aria-label={t('news.member.dashboardTitle')} aria-busy="true">
        <PageSkeleton rows={4} />
      </Card>
    )
  }

  return (
    <Card as="section" padding="lg" aria-label={t('news.member.dashboardTitle')}>
      <VStack gap={4}>
        <Flex align="center" justify="between" gap={3} wrap="wrap">
          <Flex align="center" gap={2}>
            <Newspaper size={20} className="text-action-accent" aria-hidden="true" />
            <Heading as="h2" size="lg" className="text-fg-primary">
              {t('news.member.dashboardTitle')}
            </Heading>
          </Flex>
          <ButtonLink
            to="/member/news"
            variant="ghost"
            size="sm"
            rightIcon={<ArrowRight size={16} />}
            className="min-h-11"
          >
            {t('news.viewAll')}
          </ButtonLink>
        </Flex>

        <Flex gap={2} wrap="wrap" role="tablist" aria-label={t('news.filterAllCategories')}>
          <Button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            variant={selectedCategory === 'all' ? 'primary' : 'secondary'}
            size="sm"
            className="min-h-11"
            onClick={() => setSelectedCategory('all')}
          >
            {t('news.filterAllCategories')}
          </Button>
          {NEWS_CATEGORIES.map((category) => (
            <Button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              variant={selectedCategory === category ? 'primary' : 'secondary'}
              size="sm"
              className="min-h-11"
              onClick={() => setSelectedCategory(category)}
            >
              {t(getNewsCategoryLabelKey(category))}
            </Button>
          ))}
        </Flex>

        {isLoading ? <PageSkeleton rows={3} /> : null}
        {!isLoading && isError ? (
          <PageErrorState message={t('news.loadFailed')} onRetry={() => void refetch()} />
        ) : null}
        {!isLoading && !isError && articles.length === 0 ? (
          <PageEmptyState
            title={t('news.emptyTitle')}
            description={t('news.emptyDescription')}
          />
        ) : null}
        {!isLoading && !isError && articles.length > 0 ? (
          <Box>
            <Grid cols={1} gap={4} className="md:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <NewsCard key={article.newsId} article={article} compact />
              ))}
            </Grid>
          </Box>
        ) : null}
      </VStack>
    </Card>
  )
}
