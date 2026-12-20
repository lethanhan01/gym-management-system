/**
 * cross-tab-sync.ts — Multi-tab state synchronization manager.
 * Triển khai theo tiêu chuẩn W3C BroadcastChannel API kết hợp StorageEvent fallback.
 * Đồng bộ an toàn và tức thì các trạng thái phiên làm việc (Auth, Theme) giữa các browsing contexts.
 */

export type CrossTabMessageType =
  | 'AUTH_LOGOUT'
  | 'AUTH_TOKEN_REFRESHED'
  | 'THEME_CHANGE'

export interface CrossTabPayload<T = unknown> {
  type: CrossTabMessageType
  senderId: string
  timestamp: number
  data?: T
}

const STORAGE_BRIDGE_KEY = '__cross_tab_sync_bridge__'
const CHANNEL_NAME = 'rogym_cross_tab_sync_channel'

export class CrossTabSyncManager {
  private static instance: CrossTabSyncManager | null = null
  private channel: BroadcastChannel | null = null
  private tabId: string
  private handlers = new Map<CrossTabMessageType, Set<(payload: CrossTabPayload) => void>>()
  private storageEventListener: ((event: StorageEvent) => void) | null = null

  private constructor() {
    this.tabId = `tab_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    this.initialize()
  }

  public static getInstance(): CrossTabSyncManager {
    if (!CrossTabSyncManager.instance) {
      CrossTabSyncManager.instance = new CrossTabSyncManager()
    }
    return CrossTabSyncManager.instance
  }

  public getTabId(): string {
    return this.tabId
  }

  private initialize(): void {
    if (typeof window === 'undefined') return

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME)
        this.channel.onmessage = (event: MessageEvent<CrossTabPayload>) => {
          if (event.data && event.data.senderId !== this.tabId) {
            this.dispatch(event.data)
          }
        }
      } catch {
        this.setupStorageFallback()
      }
    } else {
      this.setupStorageFallback()
    }
  }

  private setupStorageFallback(): void {
    if (typeof window === 'undefined') return

    this.storageEventListener = (event: StorageEvent) => {
      if (event.key === STORAGE_BRIDGE_KEY && event.newValue) {
        try {
          const payload = JSON.parse(event.newValue) as CrossTabPayload
          if (payload && payload.senderId !== this.tabId) {
            this.dispatch(payload)
          }
        } catch {
          // Bỏ qua nếu dữ liệu không phải JSON hợp lệ
        }
      }
    }

    window.addEventListener('storage', this.storageEventListener)
  }

  public broadcast<T>(type: CrossTabMessageType, data?: T): void {
    const payload: CrossTabPayload<T> = {
      type,
      senderId: this.tabId,
      timestamp: Date.now(),
      data,
    }

    if (this.channel) {
      try {
        this.channel.postMessage(payload)
        return
      } catch {
        // Fallback sang storage nếu channel gặp sự cố
      }
    }

    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_BRIDGE_KEY, JSON.stringify(payload))
        localStorage.removeItem(STORAGE_BRIDGE_KEY)
      } catch {
        // Bỏ qua lỗi hạn ngạch storage nếu có
      }
    }
  }

  public subscribe(
    type: CrossTabMessageType,
    handler: (payload: CrossTabPayload) => void
  ): () => void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set())
    }
    this.handlers.get(type)!.add(handler)

    return () => {
      this.handlers.get(type)?.delete(handler)
    }
  }

  private dispatch(payload: CrossTabPayload): void {
    const typeHandlers = this.handlers.get(payload.type)
    if (typeHandlers) {
      typeHandlers.forEach((handler) => {
        try {
          handler(payload)
        } catch {
          // Ngăn lỗi của 1 handler làm ảnh hưởng các handlers khác
        }
      })
    }
  }

  public destroy(): void {
    if (this.channel) {
      this.channel.close()
      this.channel = null
    }
    if (this.storageEventListener && typeof window !== 'undefined') {
      window.removeEventListener('storage', this.storageEventListener)
      this.storageEventListener = null
    }
    this.handlers.clear()
    CrossTabSyncManager.instance = null
  }
}

export const crossTabSync = CrossTabSyncManager.getInstance()
