import { useTranslation } from 'react-i18next'
import {
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display'
import { Box, PageEmptyState, PageErrorState, PageSkeleton } from '@/components/ui/layout'
import { Pagination } from '@/components/ui/navigation'
import type { NewsArticle } from '@/types/news'
import { NewsTableRow } from './NewsTableRow'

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
            {articles.map((article) => (
              <NewsTableRow
                key={article.newsId}
                article={article}
                isBusy={busyId === article.newsId}
                onTogglePin={onTogglePin}
                onToggleStatus={onToggleStatus}
                onResendLine={onResendLine}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 ? (
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      ) : null}
    </Box>
  )
}
