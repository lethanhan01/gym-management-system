export const RICH_MENU_SIZE = {
  width: 2500,
  height: 1686,
} as const

export interface RichMenuArea {
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
  action: {
    type: 'uri'
    label: string
    uri: string
  }
}

export interface RichMenuObject {
  size: {
    width: number
    height: number
  }
  selected: boolean
  name: string
  chatBarText: string
  areas: RichMenuArea[]
}

function buildLiffTarget(baseUrl: URL, redirectPath?: string): string {
  const normalizedPathname = baseUrl.pathname.replace(/\/+$/, '') || '/'
  const target = new URL(baseUrl.toString())
  target.pathname = normalizedPathname
  target.search = ''
  target.hash = ''
  if (redirectPath) {
    target.searchParams.set('redirect', redirectPath)
  }
  // Bỏ dấu "/" dư cuối cùng khi baseUrl không có path (e.g. https://liff.line.me/xxx)
  return target.pathname === '/' && !redirectPath
    ? target.origin
    : target.toString()
}

export function buildRichMenu(liffBaseUrl: string): RichMenuObject {
  const trimmed = liffBaseUrl.trim()
  if (!trimmed) {
    throw new Error('liffBaseUrl is required')
  }
  const baseUrl = new URL(trimmed)
  const halfHeight = RICH_MENU_SIZE.height / 2
  const halfWidth = RICH_MENU_SIZE.width / 2

  return {
    size: { ...RICH_MENU_SIZE },
    selected: true,
    name: 'RoGym Main Menu',
    chatBarText: 'RoGymメニュー',
    areas: [
      {
        bounds: { x: 0, y: 0, width: RICH_MENU_SIZE.width, height: halfHeight },
        action: {
          type: 'uri',
          label: 'ログイン',
          uri: buildLiffTarget(baseUrl),
        },
      },
      {
        bounds: { x: 0, y: halfHeight, width: halfWidth, height: halfHeight },
        action: {
          type: 'uri',
          label: 'チェックイン',
          uri: buildLiffTarget(baseUrl, '/member/check-in'),
        },
      },
      {
        bounds: { x: halfWidth, y: halfHeight, width: halfWidth, height: halfHeight },
        action: {
          type: 'uri',
          label: 'スケジュール',
          uri: buildLiffTarget(baseUrl, '/member/workout/sessions'),
        },
      },
    ],
  }
}
