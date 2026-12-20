import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { CrossTabSyncManager, type CrossTabPayload } from './cross-tab-sync'

describe('CrossTabSyncManager', () => {
  let mockPostMessage: ReturnType<typeof vi.fn>
  let mockClose: ReturnType<typeof vi.fn>
  let onmessageHandler: ((event: MessageEvent<CrossTabPayload>) => void) | null = null

  beforeEach(() => {
    mockPostMessage = vi.fn()
    mockClose = vi.fn()
    onmessageHandler = null

    // Mock BroadcastChannel
    class MockBroadcastChannel {
      name: string
      postMessage = mockPostMessage
      close = mockClose
      set onmessage(handler: (event: MessageEvent<CrossTabPayload>) => void) {
        onmessageHandler = handler
      }
      constructor(name: string) {
        this.name = name
      }
    }

    vi.stubGlobal('BroadcastChannel', MockBroadcastChannel)
  })

  afterEach(() => {
    CrossTabSyncManager.getInstance().destroy()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('TC-CTS-01: singleton instance initializes with unique tabId', () => {
    const manager = CrossTabSyncManager.getInstance()
    expect(manager.getTabId()).toMatch(/^tab_\d+_[a-z0-9]+$/)
  })

  it('TC-CTS-02: broadcast sends message through channel', () => {
    const manager = CrossTabSyncManager.getInstance()
    manager.broadcast('AUTH_LOGOUT', { reason: 'user_action' })

    expect(mockPostMessage).toHaveBeenCalledTimes(1)
    const payload = mockPostMessage.mock.calls[0][0] as CrossTabPayload
    expect(payload.type).toBe('AUTH_LOGOUT')
    expect(payload.senderId).toBe(manager.getTabId())
    expect(payload.data).toEqual({ reason: 'user_action' })
  })

  it('TC-CTS-03: dispatches received messages to subscribers', () => {
    const manager = CrossTabSyncManager.getInstance()
    const logoutHandler = vi.fn()
    const unsubscribe = manager.subscribe('AUTH_LOGOUT', logoutHandler)

    // Simulate incoming message from another tab
    const incomingPayload: CrossTabPayload = {
      type: 'AUTH_LOGOUT',
      senderId: 'other_tab_123',
      timestamp: Date.now(),
    }

    onmessageHandler?.({ data: incomingPayload } as MessageEvent<CrossTabPayload>)

    expect(logoutHandler).toHaveBeenCalledWith(incomingPayload)

    // Unsubscribe
    unsubscribe()
    onmessageHandler?.({ data: incomingPayload } as MessageEvent<CrossTabPayload>)
    expect(logoutHandler).toHaveBeenCalledTimes(1)
  })

  it('TC-CTS-04: ignores messages originating from the same tab', () => {
    const manager = CrossTabSyncManager.getInstance()
    const handler = vi.fn()
    manager.subscribe('THEME_CHANGE', handler)

    // Message with same tabId
    const sameTabPayload: CrossTabPayload = {
      type: 'THEME_CHANGE',
      senderId: manager.getTabId(),
      timestamp: Date.now(),
      data: 'dark',
    }

    onmessageHandler?.({ data: sameTabPayload } as MessageEvent<CrossTabPayload>)
    expect(handler).not.toHaveBeenCalled()
  })
})
