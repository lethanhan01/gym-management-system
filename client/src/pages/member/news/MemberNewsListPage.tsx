import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SearchToolbar, Select } from '@/components/ui/forms'
import {
  Box,
  Grid,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { NewsCard } from '@/components/news/NewsCard'
import { getNewsCategoryLabelKey, NEWS_CATEGORIES } from '@/components/news/news-labels'
import { useNewsFeedQuery } from '@/hooks/queries/useNews'
import type { NewsCategory } from '@/types/news'

function isNewsCategory(value: string | null): value is NewsCategory {
  return value !== null && (NEWS_CATEGORIES as readonly string[]).includes(value)
}

export default function MemberNewsListPage() {
  const { t } = useTranslation('common')
  const [searchParams, setSearchParams] = useSearchParams()

  const rawCategory = searchParams.get('category')
  const category: 'all' | NewsCategory = isNewsCategory(rawCategory) ? rawCategory : 'all'
  const search = searchParams.get('search') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)

  const { data, isLoading, isError, refetch } = useNewsFeedQuery({
    category: category === 'all' ? undefined : category,
    search: search.trim() || undefined,
    page,
    pageSize: 9,
  })

  const articles = data?.data ?? []
  const totalPages = data?.meta.totalPages ?? 1

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === 'all') {
        next.delete(key)
      } else {
        next.set(key, val)
      }
    }
    setSearchParams(next, { replace: true })
  }

  return (
    <Page className="space-y-6">
      <PageHeader
        eyebrow={t('news.member.pageEyebrow')}
        title={t('news.member.pageTitle')}
        description={t('news.member.pageDescription')}
      />

      <SearchToolbar
        value={search}
        onChange={(val) => updateParams({ search: val || null, page: '1' })}
        placeholder={t('news.searchPlaceholder')}
        filters={
          <Select
            id="member-news-category-filter"
            ariaLabel={t('news.filterAllCategories')}
            value={category}
            onValueChange={(val) => updateParams({ category: val, page: '1' })}
            className="w-full sm:w-56"
            options={[
              { value: 'all', label: t('news.filterAllCategories') },
              ...NEWS_CATEGORIES.map((cat) => ({
                value: cat,
                label: t(getNewsCategoryLabelKey(cat)),
              })),
            ]}
          />
        }
      />

      {isLoading ? <PageSkeleton rows={6} /> : null}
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
        <Box className="space-y-6">
          <Grid cols={1} gap={5} className="md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <NewsCard key={article.newsId} article={article} />
            ))}
          </Grid>
          {totalPages > 1 ? (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
            />
          ) : null}
        </Box>
      ) : null}
    </Page>
  )
}
