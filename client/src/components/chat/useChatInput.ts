import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import type { EmojiClickData } from 'emoji-picker-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export interface UseChatInputParams {
  disabled?: boolean
  isUploading?: boolean
  onSendMessage: (content: string) => Promise<void>
  onSendImage: (file: File) => Promise<void>
  onTyping?: (isTyping: boolean) => void
}

export function useChatInput({
  disabled,
  isUploading,
  onSendMessage,
  onSendImage,
  onTyping,
}: UseChatInputParams) {
  const { t } = useTranslation('chat')
  const [text, setText] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isEmojiOpen, setIsEmojiOpen] = useState(false)
  const [isSending, setIsSending] = useState(false)

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const adjustTextareaHeight = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    if (!text) {
      el.style.height = '40px'
      return
    }
    el.style.height = 'auto'
    const newHeight = Math.min(el.scrollHeight, 120)
    el.style.height = `${Math.max(newHeight, 40)}px`
  }, [text])

  useEffect(() => {
    adjustTextareaHeight()
  }, [text, adjustTextareaHeight])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current)
        typingTimerRef.current = null
      }
    }
  }, [])

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setText(val)

    if (onTyping) {
      onTyping(true)
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current)
      }
      typingTimerRef.current = setTimeout(() => {
        onTyping(false)
        typingTimerRef.current = null
      }, 1500)
    }
  }

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    const el = textareaRef.current
    if (!el) {
      setText((prev) => prev + emojiData.emoji)
      return
    }

    const start = el.selectionStart || 0
    const end = el.selectionEnd || 0
    const newText = text.substring(0, start) + emojiData.emoji + text.substring(end)
    setText(newText)

    setTimeout(() => {
      el.focus()
      const nextPos = start + emojiData.emoji.length
      el.setSelectionRange(nextPos, nextPos)
    }, 0)

    setIsEmojiOpen(false)
  }

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error(t('invalidImageTypeError', 'Chỉ hỗ trợ file ảnh định dạng JPG, PNG, hoặc WebP.'))
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error(t('maxImageSizeError', 'Kích thước ảnh tối đa cho phép là 5MB.'))
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleRemoveSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault()
    if (disabled || isSending || isUploading) return

    const trimmedText = text.trim()
    const hasImage = Boolean(selectedFile)

    if (!trimmedText && !hasImage) return

    setIsSending(true)

    if (onTyping) {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current)
        typingTimerRef.current = null
      }
      onTyping(false)
    }

    try {
      if (selectedFile) {
        const fileToUpload = selectedFile
        handleRemoveSelectedFile()
        await onSendImage(fileToUpload)
      }

      if (trimmedText) {
        setText('')
        if (textareaRef.current) {
          textareaRef.current.style.height = '40px'
        }
        await onSendMessage(trimmedText)
      }
    } catch {
      // Handled in store/service
    } finally {
      setIsSending(false)
      setTimeout(() => {
        textareaRef.current?.focus()
      }, 50)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSubmit()
    }
  }

  const canSubmit =
    (text.trim().length > 0 || Boolean(selectedFile)) && !disabled && !isSending && !isUploading

  return {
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
  }
}
