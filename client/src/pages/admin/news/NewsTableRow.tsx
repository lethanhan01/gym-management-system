import { useTranslation } from 'react-i18next'
import { Archive, Edit3, Newspaper, Pin, PinOff, Send, Trash2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Badge, Image, TableCell, TableRow } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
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

interface NewsTableRowProps {
  readonly article: NewsArticle
  readonly isBusy: boolean
  readonly onTogglePin: (article: NewsArticle) => void
  readonly onToggleStatus: (article: NewsArticle) => void
  readonly onResendLine: (article: NewsArticle) => void
  readonly onEdit: (article: NewsArticle) => void
  readonly onDelete: (article: NewsArticle) => void
}

export function NewsTableRow({
  article,
  isBusy,
  onTogglePin,
  onToggleStatus,
  onResendLine,
  onEdit,
  onDelete,
}: NewsTableRowProps) {
  const { t } = useTranslation('common')
  const coverSrc = resolveNewsCoverSrc(article.coverImageUrl)
  const pinLabel = article.isPinned ? t('news.actions.unpin') : t('news.actions.pin')
  const statusLabel =
    article.status === 'published' ? t('news.actions.archive') : t('news.actions.publish')

  return (
    <TableRow className="border-b border-line-subtle last:border-b-0 hover:bg-surface-card-hover transition-colors">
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
            aria-label={pinLabel}
            title={pinLabel}
            onClick={() => onTogglePin(article)}
          >
            {article.isPinned ? <PinOff size={15} /> : <Pin size={15} />}
          </Button>

          <Button
            variant="ghost"
            size="compact"
            disabled={isBusy}
            aria-label={statusLabel}
            title={statusLabel}
            onClick={() => onToggleStatus(article)}
          >
            {article.status === 'published' ? <Archive size={15} /> : <UploadCloud size={15} />}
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
}
