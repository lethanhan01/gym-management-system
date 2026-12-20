import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ChatFlexMessage, ChatMessage } from '@/types/chat'
import { ChatFlexBubble } from './ChatFlexBubble'
import { ChatMessageBubble } from './ChatMessageBubble'
import { resolveFlexActionUrl } from './chat-flex-utils'

const sampleFlex: ChatFlexMessage = {
  type: 'flex',
  altText: '[RoGym] Xác nhận đặt lịch tập PT',
  contents: {
    type: 'bubble',
    header: {
      type: 'box',
      layout: 'horizontal',
      contents: [
        { type: 'text', text: 'ROGYM', weight: 'bold' },
        {
          type: 'box',
          layout: 'horizontal',
          backgroundColor: '#1a3326',
          contents: [{ type: 'text', text: 'ĐẶT LỊCH THÀNH CÔNG', color: '#42e09e' }],
        },
      ],
    },
    body: {
      type: 'box',
      layout: 'vertical',
      contents: [
        { type: 'text', text: 'Xác nhận đặt lịch tập PT', weight: 'bold' },
        { type: 'separator' },
        {
          type: 'box',
          layout: 'horizontal',
          contents: [
            { type: 'text', text: 'PT' },
            { type: 'text', text: 'Coach Alex' },
          ],
        },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'button',
          style: 'primary',
          action: {
            type: 'uri',
            label: 'Xem chi tiết',
            uri: 'https://liff.line.me/12345?redirect=%2Fmember%2Fworkout%2Fsessions%3FsessionId%3D101',
          },
        },
      ],
    },
  },
}

describe('ChatFlexBubble & resolveFlexActionUrl', () => {
  it('blocks unsafe javascript: and protocol-relative URIs', () => {
    expect(resolveFlexActionUrl('javascript:alert(1)')).toBeNull()
    expect(resolveFlexActionUrl('//evil.example.com/phish')).toBeNull()
    expect(resolveFlexActionUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
  })

  it('extracts LIFF redirect to internal member route and maps it for trainer role', () => {
    const memberRes = resolveFlexActionUrl(
      'https://liff.line.me/123?redirect=%2Fmember%2Fnutrition',
      'member'
    )
    expect(memberRes).toEqual({ kind: 'internal', to: '/member/nutrition' })

    const trainerRes = resolveFlexActionUrl(
      'https://liff.line.me/123?redirect=%2Fmember%2Fnutrition',
      'trainer'
    )
    expect(trainerRes).toEqual({ kind: 'internal', to: '/trainer/nutrition-plans' })
  })

  it('renders header badge, key-value rows, and internal SPA link', () => {
    render(
      <MemoryRouter>
        <ChatFlexBubble flex={sampleFlex} viewerRole="member" />
      </MemoryRouter>
    )

    expect(screen.getByText('ROGYM')).toBeInTheDocument()
    expect(screen.getByText('ĐẶT LỊCH THÀNH CÔNG')).toBeInTheDocument()
    expect(screen.getByText('Coach Alex')).toBeInTheDocument()
    const cta = screen.getByRole('link', { name: /Xem chi tiết/i })
    expect(cta).toHaveAttribute('href', '/member/workout/sessions?sessionId=101')
  })

  it('hides message recall options menu on Flex bubbles', () => {
    const flexMsg: ChatMessage = {
      messageId: '900',
      conversationId: '1',
      senderUserId: '10',
      senderName: 'Coach Alex',
      senderAvatarUrl: null,
      isSender: true,
      messageType: 'flex',
      content: sampleFlex.altText,
      flexPayload: sampleFlex,
      attachmentUrl: null,
      createdAt: '2026-11-28T10:00:00.000Z',
    }

    render(
      <MemoryRouter>
        <ChatMessageBubble
          msg={flexMsg}
          currentUserId="10"
          onSelectImage={() => {}}
          onDeleteClick={() => {}}
        />
      </MemoryRouter>
    )

    expect(screen.queryByRole('button', { name: /Tùy chọn tin nhắn/i })).not.toBeInTheDocument()
  })
})
