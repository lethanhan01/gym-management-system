import type { ReactNode } from 'react'
import { ImageIcon, Send, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Input, Textarea } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Tooltip } from '@/components/ui/overlay'
import { cn } from '@/utils/cn'
import { ChatEmojiButton } from './ChatEmojiButton'
import { ChatImagePreview } from './ChatImagePreview'
import { useChatInput } from './useChatInput'

export interface ChatInputProps {
  conversationId?: string
  disabled?: boolean
  isUploading?: boolean
  placeholder?: string
  className?: string
  leadingAction?: ReactNode
  onSendMessage: (content: string) => Promise<void>
  onSendImage: (file: File) => Promise<void>
  onTyping?: (isTyping: boolean) => void
}

export function ChatInput({
  conversationId: _conversationId,
  disabled = false,
  isUploading = false,
  placeholder,
  className,
  leadingAction,
  onSendMessage,
  onSendImage,
  onTyping,
}: Readonly<ChatInputProps>) {
  const { t } = useTranslation('chat')
  const {
    text,
    selectedFile,
    previewUrl,
    isEmojiOpen,
    setIsEmojiOpen,
    isSending,
    textareaRef,
    fileInputRef,
    canSubmit,
    handleTextChange,
    handleEmojiClick,
    handleFileSelect,
    handleRemoveSelectedFile,
    handleSubmit,
    handleKeyDown,
  } = useChatInput({
    disabled,
    isUploading,
    onSendMessage,
    onSendImage,
    onTyping,
  })

  return (
    <Flex
      as="section"
      direction="column"
      className={cn(
        'relative rounded-2xl border border-line-subtle bg-surface-sunken p-1.5 sm:p-2 transition-all shadow-xs focus-within:border-line-accent-hover focus-within:bg-surface-card',
        disabled ? 'opacity-60 pointer-events-none' : '',
        className
      )}
    >
      {previewUrl && (
        <ChatImagePreview
          previewUrl={previewUrl}
          selectedFile={selectedFile}
          onRemove={handleRemoveSelectedFile}
        />
      )}

      <Flex align="end" className="gap-0.5 sm:gap-1.5">
        <Input
          ref={fileInputRef}
          aria-label="Tệp ảnh đính kèm"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileSelect}
          disabled={disabled || isSending || isUploading}
        />
        <Tooltip content={t('uploadImage', 'Đính kèm hình ảnh')}>
          <Button
            type="button"
            variant="icon"
            size="compact"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isSending || isUploading}
            aria-label={t('uploadImage', 'Đính kèm hình ảnh')}
            className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full text-fg-secondary hover:text-fg-primary hover:bg-surface-card-hover active:scale-95 transition-all shrink-0 disabled:opacity-40 disabled:pointer-events-none p-0 border-0"
          >
            <ImageIcon size={20} aria-hidden="true" />
          </Button>
        </Tooltip>

        {leadingAction ?? null}

        <ChatEmojiButton
          isOpen={isEmojiOpen}
          onOpenChange={setIsEmojiOpen}
          onEmojiSelect={handleEmojiClick}
          disabled={disabled || isSending || isUploading}
        />

        <Box className="flex-1 min-w-0">
          <Textarea
            ref={textareaRef}
            aria-label={placeholder || t('inputPlaceholder', 'Nhập tin nhắn...')}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || t('inputPlaceholder', 'Nhập tin nhắn...')}
            disabled={disabled || isSending || isUploading}
            rows={1}
            resize="none"
            className="w-full bg-transparent py-2.5 sm:py-2 px-2 text-base sm:text-sm text-fg-primary placeholder:text-fg-subtle outline-hidden min-h-11 sm:min-h-9 h-11 sm:h-9 max-h-32 leading-6 sm:leading-5 border-0 rounded-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-transparent"
          />
        </Box>

        <Tooltip content={t('send', 'Gửi')}>
          <Button
            type="button"
            variant="icon"
            size="compact"
            onClick={() => handleSubmit()}
            disabled={!canSubmit}
            aria-label={t('send', 'Gửi')}
            className={cn(
              'flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-all shrink-0 p-0 border-0',
              canSubmit
                ? 'text-action-accent hover:text-action-primary-hover hover:bg-action-accent-soft active:scale-95 cursor-pointer'
                : 'text-fg-disabled cursor-not-allowed pointer-events-none'
            )}
          >
            {isSending || isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin text-action-accent" aria-hidden="true" />
            ) : (
              <Send size={19} className="translate-x-[0.5px]" aria-hidden="true" />
            )}
          </Button>
        </Tooltip>
      </Flex>
    </Flex>
  )
}
