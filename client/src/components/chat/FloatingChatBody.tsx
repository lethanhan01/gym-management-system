import { Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ChatMessage, ConversationSummary } from '@/types/chat'
import { EmptyState } from '@/components/ui/feedback'
import { Box, Flex } from '@/components/ui/layout'
import { ChatInput } from './ChatInput'
import { ChatWindow } from './ChatWindow'
import { TrainerConversationList } from './TrainerConversationList'

export interface FloatingChatBodyProps {
  isMember: boolean
  isTrainer: boolean
  isTrainerListView: boolean
  currentConversation: ConversationSummary | null
  activeMessages: ChatMessage[]
  userId: string
  isLoadingMessages: boolean
  hasMoreByConversation: Record<string, boolean>
  activeTypingForRoom: Record<string, { fullName: string; timestamp: number }>
  isUploading: boolean
  isLoadingConversations: boolean
  conversations: ConversationSummary[]
  onLoadMore: (conversationId: string) => void
  onDeleteMessage: (conversationId: string, messageId: string) => Promise<void>
  onRetryMessage: (conversationId: string, tempId: string) => Promise<void>
  onSendMessage: (conversationId: string, content: string) => Promise<void>
  onSendImage: (conversationId: string, file: File) => Promise<void>
  onSendTyping: (conversationId: string, isTyping: boolean) => void
  onSelectConversation: (convId: string) => void
  onChooseTrainer: () => void
}

export function FloatingChatBody({
  isMember,
  isTrainer,
  isTrainerListView,
  currentConversation,
  activeMessages,
  userId,
  isLoadingMessages,
  hasMoreByConversation,
  activeTypingForRoom,
  isUploading,
  isLoadingConversations,
  conversations,
  onLoadMore,
  onDeleteMessage,
  onRetryMessage,
  onSendMessage,
  onSendImage,
  onSendTyping,
  onSelectConversation,
  onChooseTrainer,
}: Readonly<FloatingChatBodyProps>) {
  const { t } = useTranslation('chat')

  return (
    <Flex as="section" direction="column" className="flex-1 overflow-hidden">
      {isMember && (
        <>
          {currentConversation ? (
            <>
              <ChatWindow
                conversation={currentConversation}
                messages={activeMessages}
                currentUserId={userId}
                isLoading={isLoadingMessages}
                hasMore={hasMoreByConversation[currentConversation.conversationId] || false}
                typingUsers={activeTypingForRoom}
                className="flex-1"
                onLoadMore={() => onLoadMore(currentConversation.conversationId)}
                onDeleteMessage={(msgId) =>
                  onDeleteMessage(currentConversation.conversationId, msgId)
                }
                onRetryMessage={(tempId) =>
                  onRetryMessage(currentConversation.conversationId, tempId)
                }
              />
              {currentConversation.status === 'active' && (
                <footer className="p-2 border-t border-line-divider bg-surface-card">
                  <ChatInput
                    conversationId={currentConversation.conversationId}
                    isUploading={isUploading}
                    onSendMessage={(content) =>
                      onSendMessage(currentConversation.conversationId, content)
                    }
                    onSendImage={(file) =>
                      onSendImage(currentConversation.conversationId, file)
                    }
                    onTyping={(isTyping) =>
                      onSendTyping(currentConversation.conversationId, isTyping)
                    }
                  />
                </footer>
              )}
            </>
          ) : (
            <Flex align="center" justify="center" className="h-full p-4">
              <EmptyState
                icon={<Dumbbell size={32} aria-hidden="true" />}
                title={t('noActiveTrainer', 'Chưa có Huấn luyện viên')}
                description={t(
                  'noActiveTrainerDesc',
                  'Vui lòng chọn hoặc đăng ký dịch vụ Huấn luyện viên cá nhân để bắt đầu trao đổi.'
                )}
                actionLabel={t('chooseTrainerNow', 'Chọn Huấn luyện viên ngay')}
                onAction={onChooseTrainer}
                size="sm"
              />
            </Flex>
          )}
        </>
      )}

      {isTrainer && (
        <>
          {isTrainerListView || !currentConversation ? (
            <Box className="flex-1 overflow-y-auto p-2 space-y-1">
              <TrainerConversationList
                isLoadingConversations={isLoadingConversations}
                conversations={conversations}
                onSelectConversation={onSelectConversation}
              />
            </Box>
          ) : (
            <>
              <ChatWindow
                conversation={currentConversation}
                messages={activeMessages}
                currentUserId={userId}
                isLoading={isLoadingMessages}
                hasMore={hasMoreByConversation[currentConversation.conversationId] || false}
                typingUsers={activeTypingForRoom}
                className="flex-1"
                onLoadMore={() => onLoadMore(currentConversation.conversationId)}
                onDeleteMessage={(msgId) =>
                  onDeleteMessage(currentConversation.conversationId, msgId)
                }
                onRetryMessage={(tempId) =>
                  onRetryMessage(currentConversation.conversationId, tempId)
                }
              />
              {currentConversation.status === 'active' && (
                <footer className="p-2 border-t border-line-divider bg-surface-card">
                  <ChatInput
                    conversationId={currentConversation.conversationId}
                    isUploading={isUploading}
                    onSendMessage={(content) =>
                      onSendMessage(currentConversation.conversationId, content)
                    }
                    onSendImage={(file) =>
                      onSendImage(currentConversation.conversationId, file)
                    }
                    onTyping={(isTyping) =>
                      onSendTyping(currentConversation.conversationId, isTyping)
                    }
                  />
                </footer>
              )}
            </>
          )}
        </>
      )}
    </Flex>
  )
}
