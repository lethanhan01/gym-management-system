// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import {
  useAuthStore,
  onLogout,
  useCurrentUser,
  useIsAuthenticated,
  useAuthToken,
  useAuthHydrated,
  type AuthUser,
} from './authStore'
import { useChatStore } from './chat.store'
import { logger } from '@/lib/logger'

describe('authStore and onLogout Protocol', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth()
    vi.clearAllMocks()
  })

  it('TC-AS-01: sets authentication data correctly', () => {
    const mockUser: AuthUser = {
      userId: 'user-123',
      email: 'member@rogym.vn',
      fullName: 'Test Member',
      roles: ['member'],
    }

    useAuthStore.getState().setAuth(mockUser, 'mock-jwt-token-xyz')

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.token).toBe('mock-jwt-token-xyz')
    expect(state.user?.email).toBe('member@rogym.vn')
  })

  it('TC-AS-02: onLogout callback is called when clearAuth is triggered', () => {
    const mockCallback = vi.fn()
    const unsubscribe = onLogout(mockCallback)

    useAuthStore.getState().clearAuth()
    expect(mockCallback).toHaveBeenCalledTimes(1)

    // Unsubscribe and trigger again
    unsubscribe()
    useAuthStore.getState().clearAuth()
    expect(mockCallback).toHaveBeenCalledTimes(1)
  })

  it('TC-AS-03: clearAuth automatically resets chatStore state and listeners', () => {
    // Populate chatStore state
    useChatStore.setState({
      activeConversationId: 'conv-999',
      unreadTotal: 10,
    })

    expect(useChatStore.getState().activeConversationId).toBe('conv-999')
    expect(useChatStore.getState().unreadTotal).toBe(10)

    // Trigger clearAuth (logout)
    useAuthStore.getState().clearAuth()

    // Expect chatStore to be wiped clean
    expect(useChatStore.getState().activeConversationId).toBeNull()
    expect(useChatStore.getState().unreadTotal).toBe(0)
  })

  it('TC-AS-04: logs error using logger when a logout listener throws', () => {
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => {})
    const faultyListener = vi.fn(() => {
      throw new Error('Listener failed')
    })
    const unsub = onLogout(faultyListener)

    useAuthStore.getState().clearAuth()
    expect(faultyListener).toHaveBeenCalled()
    expect(errorSpy).toHaveBeenCalledWith(
      'Error during logout listener cleanup',
      expect.any(Error)
    )

    unsub()
    errorSpy.mockRestore()
  })

  it('TC-AS-05: atomic selectors return correct slices', () => {
    const mockUser: AuthUser = {
      userId: 'admin-1',
      email: 'admin@rogym.vn',
      fullName: 'Admin User',
      roles: ['admin'],
    }

    useAuthStore.getState().setAuth(mockUser, 'admin-token')
    useAuthStore.getState().setHasHydrated(true)

    const { result: userRes } = renderHook(() => useCurrentUser())
    const { result: isAuthRes } = renderHook(() => useIsAuthenticated())
    const { result: tokenRes } = renderHook(() => useAuthToken())
    const { result: hydratedRes } = renderHook(() => useAuthHydrated())

    expect(userRes.current?.userId).toBe('admin-1')
    expect(isAuthRes.current).toBe(true)
    expect(tokenRes.current).toBe('admin-token')
    expect(hydratedRes.current).toBe(true)
  })
})


