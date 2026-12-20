import { Fragment, useMemo } from 'react'
import { Box } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { parseNewsMarkdownBlocks, type NewsInlineSegment } from '@/utils/news-markdown'

interface NewsMarkdownContentProps {
  readonly content: string
}

function renderSegments(segments: NewsInlineSegment[], keyPrefix: string) {
  return segments.map((seg, idx) => {
    const key = `${keyPrefix}-${idx}`
    if (seg.type === 'bold') {
      return (
        <strong key={key} className="font-semibold text-fg-primary">
          {seg.text}
        </strong>
      )
    }
    if (seg.type === 'italic') {
      return (
        <em key={key} className="italic">
          {seg.text}
        </em>
      )
    }
    return <Fragment key={key}>{seg.text}</Fragment>
  })
}

export function NewsMarkdownContent({ content }: NewsMarkdownContentProps) {
  const blocks = useMemo(() => parseNewsMarkdownBlocks(content), [content])

  return (
    <Box as="section" className="space-y-4 text-base leading-relaxed text-fg-secondary">
      {blocks.map((block, index) => {
        const blockKey = `block-${index}`
        if (block.type === 'h2') {
          return (
            <Heading key={blockKey} as="h2" size="lg" className="pt-2 text-fg-primary">
              {renderSegments(block.segments, blockKey)}
            </Heading>
          )
        }
        if (block.type === 'h3') {
          return (
            <Heading key={blockKey} as="h3" size="md" className="pt-1 text-fg-primary">
              {renderSegments(block.segments, blockKey)}
            </Heading>
          )
        }
        if (block.type === 'list') {
          return (
            <ul key={blockKey} className="list-disc space-y-2 pl-6 text-fg-secondary">
              {block.items.map((item, itemIdx) => (
                <li key={`${blockKey}-li-${itemIdx}`} className="leading-relaxed">
                  {renderSegments(item, `${blockKey}-li-${itemIdx}`)}
                </li>
              ))}
            </ul>
          )
        }
        return (
          <Text key={blockKey} as="p" size="md" className="leading-relaxed text-fg-secondary">
            {block.lines.map((line, lineIdx) => (
              <Fragment key={`${blockKey}-line-${lineIdx}`}>
                {lineIdx > 0 ? <br /> : null}
                {renderSegments(line, `${blockKey}-line-${lineIdx}`)}
              </Fragment>
            ))}
          </Text>
        )
      })}
    </Box>
  )
}
