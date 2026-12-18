import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BackButton, ButtonLink } from '@/components/ui/actions'
import { Badge, Card, Image } from '@/components/ui/data-display'
import {
  Box,
  Flex,
  Page,
  PageEmptyState,
  PageErrorState,
  PageSkeleton,
  VStack,
} from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { NewsMarkdownContent } from '@/components/news/NewsMarkdownContent'
import { getNewsCategoryLabelKey, NEWS_CATEGORY_TONE } from '@/components/news/news-labels'
import { useNewsFeedDetailQuery } from '@/hooks/queries/useNews'
import { formatDate } from '@/utils/date'
import { resolveNewsCoverSrc } from '@/utils/news-markdown'

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const maybeResponse = (error as { response?: { status?: number } }).response
  return maybeResponse?.status === 404
}

export default function MemberNewsDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation('common')
  const { data: article, isLoading, isError, error, refetch } = useNewsFeedDetailQuery(id)

  if (isLoading) {
    return (
      <Page className="mx-auto max-w-4xl space-y-6">
        <BackButton to="/member/news" label={t('news.backToNews')} />
        <PageSkeleton rows={6} />
      </Page>
    )
  }

  if (isError && isNotFoundError(error)) {
    return (
      <Page className="mx-auto max-w-4xl space-y-6">
        <BackButton to="/member/news" label={t('news.backToNews')} />
        <PageEmptyState
          title={t('news.detailNotFoundTitle')}
          description={t('news.detailNotFoundDesc')}
          action={
            <ButtonLink to="/member/news" variant="primary" className="min-h-11">
              {t('news.backToNews')}
            </ButtonLink>
          }
        />
      </Page>
    )
  }

  if (isError || !article) {
    return (
      <Page className="mx-auto max-w-4xl space-y-6">
        <BackButton to="/member/news" label={t('news.backToNews')} />
        <PageErrorState message={t('news.loadFailed')} onRetry={() => void refetch()} />
      </Page>
    )
  }

  const coverSrc = resolveNewsCoverSrc(article.coverImageUrl)
  const displayDate = formatDate(article.publishedAt ?? article.createdAt)

  return (
    <Page className="mx-auto max-w-4xl space-y-6">
      <BackButton to="/member/news" label={t('news.backToNews')} />

      <Card as="article" padding="none" className="overflow-hidden border border-line-subtle bg-surface-card">
        {coverSrc ? (
          <Box className="aspect-video w-full overflow-hidden bg-surface-elevated">
            <Image
              src={coverSrc}
              alt={article.title}
              fit="cover"
              containerClassName="h-full w-full"
            />
          </Box>
        ) : null}

        <VStack gap={5} className="p-6 sm:p-8">
          <Flex align="center" gap={3} wrap="wrap">
            <Badge tone={NEWS_CATEGORY_TONE[article.category]} size="sm">
              {t(getNewsCategoryLabelKey(article.category))}
            </Badge>
            <Text as="time" size="sm" tone="muted">
              {displayDate}
            </Text>
          </Flex>

          <Heading as="h1" size="2xl" className="leading-tight text-fg-primary">
            {article.title}
          </Heading>

          <Text size="lg" tone="muted" className="font-medium leading-relaxed">
            {article.summary}
          </Text>

          <NewsMarkdownContent content={article.content} />
        </VStack>
      </Card>
    </Page>
  )
}
