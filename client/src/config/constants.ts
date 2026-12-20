/**
 * RoGym Client Application System Constants
 */

export const APP_CONFIG = {
  APP_NAME: 'RoGym Management System',
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  STORAGE_KEYS: {
    AUTH_TOKEN: 'rogym_auth_token',
    THEME: 'rogym_theme',
    LANGUAGE: 'rogym_language',
    LINE_STATE: 'rogym_line_state',
  },
  TIMEOUTS: {
    API_REQUEST_MS: 15_000,
    TOAST_DURATION_MS: 4_000,
    DEBOUNCE_SEARCH_MS: 300,
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  },
} as const

export type AppConfig = typeof APP_CONFIG
