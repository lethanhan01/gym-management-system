import { useTranslation } from 'react-i18next'
import { Archive, Edit3, Newspaper, Pin, PinOff, Send, Trash2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import {
  Badge,
  Image,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display'
import { Box, Flex, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import { Text } from '@/components/ui/typography'
import {
  getNewsCategoryLabelKey,
  getNewsStatusLabelKey,
  NEWS_CATEGORY_TONE,
  NEWS_STATUS_TONE,
} from '@/components/news/news-labels'
import type { NewsArticle } from '@/types/news'
import { formatDate, formatDateTime } from '@/utils/date'
import { resolveNewsCoverSrc } from '@/utils/news-markdown'

interface NewsTableProps {
  readonly articles: NewsArticle[]
  readonly loading: boolean
  readonly error: string | null
  readonly page: number
  readonly totalPages: number
  readonly busyId: string | null
  readonly onRetry: () => void
  readonly onPageChange: (page: number) => void
  readonly onTogglePin: (article: NewsArticle) => void
  readonly onToggleStatus: (article: NewsArticle) => void
  readonly onResendLine: (article: NewsArticle) => void
  readonly onEdit: (article: NewsArticle) => void
  readonly onDelete: (article: NewsArticle) => void
}

export function NewsTable({
  articles,
  loading,
  error,
  page,
  totalPages,
  busyId,
  onRetry,
  onPageChange,
  onTogglePin,
  onToggleStatus,
  onResendLine,
  onEdit,
  onDelete,
}: NewsTableProps) {
  const { t } = useTranslation('common')

  if (loading) return <PageSkeleton rows={5} />
  if (error) return <PageErrorState message={error} onRetry={onRetry} />
  if (articles.length === 0) {
    return (
      <PageEmptyState
        title={t('news.emptyTitle')}
        description={t('news.emptyDescription')}
      />
    )
  }

  return (
    <Box className="space-y-4">
      <TableContainer className="overflow-x-auto rounded-2xl border border-line-subtle bg-surface-card">
        <Table className="w-full min-w-220 border-collapse text-sm">
          <TableHeader>
            <TableRow className="border-b border-line-subtle">
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('news.table.article')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('news.table.category')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('news.table.status')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('news.table.lineStatus')}
              </TableHead>
              <TableHead className="p-3.5 text-left text-xs font-semibold text-fg-muted">
                {t('news.table.publishedAt')}
              </TableHead>
              <TableHead className="p-3.5 text-right text-xs font-semibold text-fg-muted">
                {t('news.table.actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article) => {
              const coverSrc = resolveNewsCoverSrc(article.coverImageUrl)
              const isBusy = busyId === article.newsId
              return (
                <TableRow
                  key={article.newsId}
                  className="border-b border-line-subtle last:border-b-0 hover:bg-surface-card-hover transition-colors"
                >
                  <TableCell className="p-3.5 align-top">
                    <Flex align="start" gap={3}>
                      <Box className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-line-subtle bg-surface-elevated">
                        {coverSrc ? (
                          <Image src={coverSrc} alt={article.title} fit="cover" containerClassName="h-full w-full" />
                        ) : (
                          <Flex align="center" justify="center" className="h-full w-full text-fg-muted">
                            <Newspaper size={16} aria-hidden="true" />
                          </Flex>
                        )}
                      </Box>
                      <Box className="min-w-0">
                        <Flex align="center" gap={2} wrap="wrap">
                          <Text weight="semibold" className="line-clamp-1 text-fg-primary">
                            {article.title}
                          </Text>
                          {article.isPinned ? (
                            <Badge tone="accent" size="xs">
                              {t('news.pinnedBadge')}
                            </Badge>
                          ) : null}
                        </Flex>
                        <Text size="xs" tone="muted" className="mt-1 line-clamp-1">
                          {article.summary}
                        </Text>
                      </Box>
                    </Flex>
                  </TableCell>

                  <TableCell className="p-3.5 align-top">
                    <Badge tone={NEWS_CATEGORY_TONE[article.category]} size="xs">
                      {t(getNewsCategoryLabelKey(article.category))}
                    </Badge>
                  </TableCell>

                  <TableCell className="p-3.5 align-top">
                    <Badge tone={NEWS_STATUS_TONE[article.status]} size="xs">
                      {t(getNewsStatusLabelKey(article.status))}
                    </Badge>
                  </TableCell>

                  <TableCell className="p-3.5 align-top">
                    {article.lineNotifiedAt ? (
                      <Badge tone="info" size="xs">
                        {t('news.table.lineSentAt', { time: formatDateTime(article.lineNotifiedAt) })}
                      </Badge>
                    ) : (
                      <Text size="xs" tone="muted">
                        {t('news.table.lineNotSent')}
                      </Text>
                    )}
                  </TableCell>

                  <TableCell className="p-3.5 align-top">
                    <Text size="xs" tone="muted">
                      {article.publishedAt ? formatDate(article.publishedAt) : t('news.table.notPublished')}
                    </Text>
                  </TableCell>

                  <TableCell className="p-3.5 align-top">
                    <Flex justify="end" gap={1} wrap="nowrap">
                      <Button
                        variant="ghost"
                        size="compact"
                        disabled={isBusy}
                        aria-label={article.isPinned ? t('news.actions.unpin') : t('news.actions.pin')}
                        title={article.isPinned ? t('news.actions.unpin') : t('news.actions.pin')}
                        onClick={() => onTogglePin(article)}
                      >
                        {article.isPinned ? <PinOff size={15} /> : <Pin size={15} />}
                      </Button>

                      <Button
                        variant="ghost"
                        size="compact"
                        disabled={isBusy}
                        aria-label={
                          article.status === 'published'
                            ? t('news.actions.archive')
                            : t('news.actions.publish')
                        }
                        title={
                          article.status === 'published'
                            ? t('news.actions.archive')
                            : t('news.actions.publish')
                        }
                        onClick={() => onToggleStatus(article)}
                      >
                        {article.status === 'published' ? (
                          <Archive size={15} />
                        ) : (
                          <UploadCloud size={15} />
                        )}
                      </Button>

                      {article.status === 'published' ? (
                        <Button
                          variant="ghost"
                          size="compact"
                          disabled={isBusy}
                          aria-label={t('news.actions.resendLine')}
                          title={t('news.actions.resendLine')}
                          onClick={() => onResendLine(article)}
                        >
                          <Send size={15} />
                        </Button>
                      ) : null}

                      <Button
                        variant="ghost"
                        size="compact"
                        disabled={isBusy}
                        aria-label={t('news.actions.edit')}
                        title={t('news.actions.edit')}
                        onClick={() => onEdit(article)}
                      >
                        <Edit3 size={15} />
                      </Button>

                      <Button
                        variant="ghost"
                        size="compact"
                        disabled={isBusy}
                        aria-label={t('news.actions.delete')}
                        title={t('news.actions.delete')}
                        onClick={() => onDelete(article)}
                      >
                        <Trash2 size={15} className="text-status-danger-fg" />
                      </Button>
                    </Flex>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 ? (
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      ) : null}
    </Box>
  )
}
