import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chat.store'

export interface UseChatNotificationsOptions {
  enabled?: boolean
  autoFetch?: boolean
}

/**
 * Hook quản lý kết nối socket thời gian thực và nạp dữ liệu chat khi cần
 * Phục vụ cho Member và Trainer trên trang Trò chuyện
 */
export function useChatNotifications(options: UseChatNotificationsOptions = {}) {
  const { enabled = true, autoFetch = true } = options
  const user = useAuthStore((state) => state.user)
  const token = useAuthStore((state) => state.token)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const initSocket = useChatStore((state) => state.initSocket)
  const cleanupSocket = useChatStore((state) => state.cleanupSocket)
  const fetchConversations = useChatStore((state) => state.fetchConversations)
  const fetchActiveMemberConversation = useChatStore(
    (state) => state.fetchActiveMemberConversation
  )
  const isConnected = useChatStore((state) => state.isConnected)
  const unreadTotal = useChatStore((state) => state.unreadTotal)

  const initializedTokenRef = useRef<string | null>(null)

  const isEligible = Boolean(
    isAuthenticated &&
      token &&
      user?.roles.some((r) => r === 'member' || r === 'trainer' || (r as string) === 'pt')
  )

  const rolesKey = (user?.roles ?? []).slice().sort().join(',')
  const isMember = Boolean(user?.roles.includes('member'))

  useEffect(() => {
    if (!enabled || !isEligible || !token) {
      if (initializedTokenRef.current) {
        cleanupSocket()
        initializedTokenRef.current = null
      }
      return
    }

    if (initializedTokenRef.current === token) return
    initializedTokenRef.current = token

    // Khởi tạo kết nối Socket
    initSocket(token)

    if (autoFetch) {
      // Nạp danh sách cuộc trò chuyện
      void fetchConversations()

      // Nếu là hội viên, nạp cuộc trò chuyện với PT chính
      if (isMember) {
        void fetchActiveMemberConversation()
      }
    }
  }, [
    enabled,
    autoFetch,
    isEligible,
    token,
    rolesKey,
    isMember,
    initSocket,
    cleanupSocket,
    fetchConversations,
    fetchActiveMemberConversation,
  ])

  // Dọn dẹp socket khi unmount component (hoặc khi rời layout dashboard)
  useEffect(() => {
    return () => {
      if (initializedTokenRef.current) {
        cleanupSocket()
        initializedTokenRef.current = null
      }
    }
  }, [cleanupSocket])

  return {
    isEligible,
    isConnected,
    unreadTotal,
  }
}
