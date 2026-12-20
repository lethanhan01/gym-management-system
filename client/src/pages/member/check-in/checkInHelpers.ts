import { getApiError, getApiErrorCode } from '@/lib/api-error'

export type ScanState = 'idle' | 'starting' | 'scanning' | 'blocked' | 'stopped'

export interface QrErrorMessages {
  expired: string
  invalid: string
  alreadyCheckedIn: string
  noSub: string
  defaultError: string
}

export function resolveQrErrorMessage(err: unknown, messages: QrErrorMessages): string {
  const code = getApiErrorCode(err)
  switch (code) {
    case 'QR_TOKEN_EXPIRED':
      return messages.expired
    case 'QR_TOKEN_INVALID':
      return messages.invalid
    case 'QR_CHECKIN_ALREADY_TODAY':
      return messages.alreadyCheckedIn
    case 'MEMBER_NO_ACTIVE_SUBSCRIPTION':
      return messages.noSub
    default:
      return getApiError(err, messages.defaultError)
  }
}

export interface ScanStatusLabels {
  starting: string
  scanning: string
  blocked: string
  stopped: string
}

export function getScanStatusLabel(scanState: ScanState, labels: ScanStatusLabels): string {
  switch (scanState) {
    case 'starting':
      return labels.starting
    case 'scanning':
      return labels.scanning
    case 'blocked':
      return labels.blocked
    case 'stopped':
    case 'idle':
    default:
      return labels.stopped
  }
}
