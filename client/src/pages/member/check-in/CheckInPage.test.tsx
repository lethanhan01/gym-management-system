import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import CheckInPage from './CheckInPage'
import { resolveQrErrorMessage, getScanStatusLabel } from './checkInHelpers'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog } from '@/types/attendance'

const mockStop = vi.fn()
let mockDecodeCallback: ((result: { getText: () => string }) => void) | null = null
const mockDecodeFromVideoDevice = vi.fn()

vi.mock('@zxing/browser', () => {
  return {
    BrowserQRCodeReader: class {
      decodeFromVideoDevice = (...args: unknown[]) => mockDecodeFromVideoDevice(...args)
    },
  }
})

vi.mock('@/services/attendance.service', () => ({
  attendanceService: {
    qrCheckin: vi.fn(),
  },
}))

describe('Member CheckInPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockDecodeCallback = null
    mockDecodeFromVideoDevice.mockImplementation(
      async (
        _deviceId: string | undefined,
        _video: HTMLVideoElement,
        callback: (result: { getText: () => string }) => void
      ) => {
        mockDecodeCallback = callback
        return {
          stop: mockStop,
        }
      }
    )
  })

  it('TC-CK-01: renders header, instructions, and video element correctly', async () => {
    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(document.querySelector('video')).toBeInTheDocument()
  })

  it('TC-CK-02: dynamically imports zxing, initiates scan, and submits detected token', async () => {
    const mockLog: AttendanceLog = {
      attendanceId: 'att-123',
      memberId: 'mem-001',
      memberCode: 'MEM001',
      memberName: 'Nguyen Van A',
      subscriptionId: 'sub-001',
      sessionId: null,
      startTime: '2026-09-19T08:00:00Z',
      endTime: null,
      method: 'qr',
    }
    vi.mocked(attendanceService.qrCheckin).mockResolvedValueOnce(mockLog)

    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    // Wait for scanner to mount and register callback
    await waitFor(() => {
      expect(mockDecodeCallback).not.toBeNull()
    })

    // Simulate detection of a QR token
    mockDecodeCallback!({ getText: () => 'valid-qr-token-xyz' })

    await waitFor(() => {
      expect(attendanceService.qrCheckin).toHaveBeenCalledWith('valid-qr-token-xyz')
    })
  })

  it('TC-CK-03: handles camera access rejection and shows error message', async () => {
    mockDecodeFromVideoDevice.mockRejectedValueOnce(new Error('Permission denied'))

    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/Không thể mở camera/i)).toBeInTheDocument()
    })
  })

  it('TC-CK-04: calls controls.stop() when component unmounts to prevent camera media stream leak', async () => {
    const { unmount } = render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(mockDecodeCallback).not.toBeNull()
    })

    unmount()

    expect(mockStop).toHaveBeenCalled()
  })

  it('TC-CK-05: stops active MediaStream tracks and sets video.srcObject to null on unmount', async () => {
    const mockTrackStop = vi.fn()
    const mockStream = {
      getTracks: () => [{ stop: mockTrackStop }],
    }

    const { unmount, container } = render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    const videoElement = container.querySelector('video') as HTMLVideoElement
    expect(videoElement).not.toBeNull()
    Object.defineProperty(videoElement, 'srcObject', {
      value: mockStream,
      writable: true,
      configurable: true,
    })

    await waitFor(() => {
      expect(mockDecodeCallback).not.toBeNull()
    })

    unmount()

    expect(mockTrackStop).toHaveBeenCalledTimes(1)
    expect(videoElement.srcObject).toBeNull()
  })

  it('TC-CK-06: displays starting loader while scanner is starting up', () => {
    // Delay decodeFromVideoDevice resolution to inspect starting state
    mockDecodeFromVideoDevice.mockReturnValueOnce(new Promise(() => {}))

    render(
      <MemoryRouter>
        <CheckInPage />
      </MemoryRouter>
    )

    const loader = screen.getByTestId('camera-starting-loader')
    expect(loader).toBeInTheDocument()
    expect(loader).toHaveTextContent(/đang mở camera/i)
  })

  it('TC-CK-07: resolveQrErrorMessage maps API error codes to appropriate messages', () => {
    const messages = {
      expired: 'Expired',
      invalid: 'Invalid',
      alreadyCheckedIn: 'Already Checked In',
      noSub: 'No Sub',
      defaultError: 'Default Error',
    }
    expect(
      resolveQrErrorMessage({ isAxiosError: true, response: { data: { code: 'QR_TOKEN_EXPIRED' } } }, messages)
    ).toBe('Expired')
    expect(
      resolveQrErrorMessage({ isAxiosError: true, response: { data: { code: 'QR_TOKEN_INVALID' } } }, messages)
    ).toBe('Invalid')
    expect(
      resolveQrErrorMessage(
        { isAxiosError: true, response: { data: { code: 'QR_CHECKIN_ALREADY_TODAY' } } },
        messages
      )
    ).toBe('Already Checked In')
    expect(
      resolveQrErrorMessage(
        { isAxiosError: true, response: { data: { code: 'MEMBER_NO_ACTIVE_SUBSCRIPTION' } } },
        messages
      )
    ).toBe('No Sub')
    expect(resolveQrErrorMessage(new Error('Unknown error'), messages)).toBe('Unknown error')
  })

  it('TC-CK-08: getScanStatusLabel returns correct labels according to scan state', () => {
    const labels = {
      starting: 'Starting',
      scanning: 'Scanning',
      blocked: 'Blocked',
      stopped: 'Stopped',
    }
    expect(getScanStatusLabel('starting', labels)).toBe('Starting')
    expect(getScanStatusLabel('scanning', labels)).toBe('Scanning')
    expect(getScanStatusLabel('blocked', labels)).toBe('Blocked')
    expect(getScanStatusLabel('stopped', labels)).toBe('Stopped')
    expect(getScanStatusLabel('idle', labels)).toBe('Stopped')
  })
})
