import { useTranslation } from 'react-i18next'
import { Newspaper, Pin } from 'lucide-react'
import { ButtonLink } from '@/components/ui/actions'
import { Badge, Card, Image } from '@/components/ui/data-display'
import { Box, Flex, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import type { NewsArticle } from '@/types/news'
import { formatDate } from '@/utils/date'
import { resolveNewsCoverSrc } from '@/utils/news-markdown'
import { getNewsCategoryLabelKey, NEWS_CATEGORY_TONE } from './news-labels'

interface NewsCardProps {
  readonly article: NewsArticle
  readonly compact?: boolean
}

export function NewsCard({ article, compact = false }: NewsCardProps) {
  const { t } = useTranslation('common')
  const coverSrc = resolveNewsCoverSrc(article.coverImageUrl)
  const displayDate = formatDate(article.publishedAt ?? article.createdAt)

  return (
    <Card
      as="article"
      padding="none"
      className="flex h-full flex-col overflow-hidden border border-line-subtle bg-surface-card transition-colors hover:border-line-strong"
    >
      <Box className="relative aspect-video w-full overflow-hidden bg-surface-elevated">
        {coverSrc ? (
          <Image
            src={coverSrc}
            alt={article.title}
            fit="cover"
            containerClassName="h-full w-full"
          />
        ) : (
          <Flex align="center" justify="center" className="h-full w-full text-fg-muted">
            <Newspaper size={32} aria-hidden="true" />
          </Flex>
        )}
      </Box>

      <VStack gap={2} className="flex-1 p-4">
        <Flex align="center" justify="between" gap={2} wrap="wrap">
          <Flex align="center" gap={2} wrap="wrap">
            <Badge tone={NEWS_CATEGORY_TONE[article.category]} size="xs">
              {t(getNewsCategoryLabelKey(article.category))}
            </Badge>
            {article.isPinned ? (
              <Badge tone="accent" size="xs" leftIcon={<Pin size={10} aria-hidden="true" />}>
                {t('news.pinnedBadge')}
              </Badge>
            ) : null}
          </Flex>
          <Text as="time" size="xs" tone="muted" className="shrink-0 whitespace-nowrap">
            {displayDate}
          </Text>
        </Flex>

        <Heading
          as="h3"
          size={compact ? 'sm' : 'md'}
          className="line-clamp-2 text-fg-primary"
        >
          {article.title}
        </Heading>

        <Text size="sm" tone="muted" className="line-clamp-2 flex-1">
          {article.summary}
        </Text>

        <Box className="pt-2">
          <ButtonLink
            to={`/member/news/${article.newsId}`}
            variant="ghost"
            size="sm"
            className="min-h-11 w-full justify-center"
          >
            {t('news.readMore')}
          </ButtonLink>
        </Box>
      </VStack>
    </Card>
  )
}
