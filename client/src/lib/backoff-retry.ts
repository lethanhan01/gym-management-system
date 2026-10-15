/**
 * Exponential Backoff with Full Jitter Utility (API-004)
 * Automatically retries transient network failures or 5xx server glitches.
 */

export interface RetryOptions {
  maxRetries?: number
  initialDelayMs?: number
  maxDelayMs?: number
  factor?: number
  jitter?: boolean
  shouldRetry?: (error: unknown, attempt: number) => boolean
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function retryWithBackoff<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelayMs = 300,
    maxDelayMs = 5000,
    factor = 2,
    jitter = true,
    shouldRetry = () => true,
  } = options

  let attempt = 0

  while (true) {
    try {
      attempt++
      return await operation(attempt)
    } catch (error) {
      if (attempt > maxRetries || !shouldRetry(error, attempt)) {
        throw error
      }

      // Calculate exponential backoff delay: initialDelay * factor^(attempt - 1)
      const calculatedDelay = initialDelayMs * Math.pow(factor, attempt - 1)
      const cappedDelay = Math.min(calculatedDelay, maxDelayMs)

      // Apply Full Jitter: random between 0 and cappedDelay
      const actualDelay = jitter ? Math.floor(Math.random() * cappedDelay) : cappedDelay

      await sleep(actualDelay)
    }
  }
}
