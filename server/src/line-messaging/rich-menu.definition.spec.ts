import { buildRichMenu, RICH_MENU_SIZE } from './rich-menu.definition'

const LIFF_BASE_URL = 'https://liff.line.me/2010144670-0RjWIyfv'

describe('buildRichMenu', () => {
  it('returns a 2500x1686 Japanese-only 3-zone rich menu payload', () => {
    const menu = buildRichMenu(LIFF_BASE_URL)

    expect(menu.size).toEqual(RICH_MENU_SIZE)
    expect(menu.size).toEqual({ width: 2500, height: 1686 })
    expect(menu.selected).toBe(true)
    expect(menu.name).toBe('RoGym Main Menu')
    expect(menu.chatBarText).toBe('RoGymメニュー')
    expect(menu.chatBarText.length).toBeLessThanOrEqual(14)
    expect(menu.areas).toHaveLength(3)
  })

  it('covers the entire 2500x1686 canvas with non-overlapping bounds', () => {
    const menu = buildRichMenu(LIFF_BASE_URL)
    const { width, height } = menu.size

    let totalArea = 0
    for (const area of menu.areas) {
      const { x, y, width: w, height: h } = area.bounds
      expect(x).toBeGreaterThanOrEqual(0)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(w).toBeGreaterThan(0)
      expect(h).toBeGreaterThan(0)
      expect(x + w).toBeLessThanOrEqual(width)
      expect(y + h).toBeLessThanOrEqual(height)
      totalArea += w * h
    }

    expect(totalArea).toBe(width * height)

    for (let i = 0; i < menu.areas.length; i++) {
      for (let j = i + 1; j < menu.areas.length; j++) {
        const a = menu.areas[i].bounds
        const b = menu.areas[j].bounds
        const overlapsX = a.x < b.x + b.width && a.x + a.width > b.x
        const overlapsY = a.y < b.y + b.height && a.y + a.height > b.y
        expect(overlapsX && overlapsY).toBe(false)
      }
    }
  })

  it('maps the 3 zones to login (no redirect), check-in QR, and workout schedule', () => {
    const menu = buildRichMenu(LIFF_BASE_URL)
    const [loginArea, checkInArea, scheduleArea] = menu.areas

    expect(loginArea.bounds).toEqual({ x: 0, y: 0, width: 2500, height: 843 })
    expect(loginArea.action).toEqual({
      type: 'uri',
      label: 'ログイン',
      uri: LIFF_BASE_URL,
    })

    expect(checkInArea.bounds).toEqual({ x: 0, y: 843, width: 1250, height: 843 })
    expect(checkInArea.action.type).toBe('uri')
    expect(checkInArea.action.label).toBe('チェックイン')
    const checkInUrl = new URL(checkInArea.action.uri)
    expect(checkInUrl.origin + checkInUrl.pathname).toBe(LIFF_BASE_URL)
    expect(checkInUrl.searchParams.get('redirect')).toBe('/member/check-in')

    expect(scheduleArea.bounds).toEqual({ x: 1250, y: 843, width: 1250, height: 843 })
    expect(scheduleArea.action.type).toBe('uri')
    expect(scheduleArea.action.label).toBe('スケジュール')
    const scheduleUrl = new URL(scheduleArea.action.uri)
    expect(scheduleUrl.origin + scheduleUrl.pathname).toBe(LIFF_BASE_URL)
    expect(scheduleUrl.searchParams.get('redirect')).toBe('/member/workout/sessions')
  })

  it('keeps all user-facing labels within LINE limits and free of Vietnamese diacritics', () => {
    const menu = buildRichMenu(LIFF_BASE_URL)
    const vietnameseDiacritics = /[\u00c0-\u1ef9]/
    const allowedChars = /^[\u3040-\u30ff\u4e00-\u9fffA-Za-z]+$/

    expect(vietnameseDiacritics.test(menu.chatBarText)).toBe(false)
    expect(allowedChars.test(menu.chatBarText)).toBe(true)

    for (const area of menu.areas) {
      expect(area.action.label.length).toBeGreaterThan(0)
      expect(area.action.label.length).toBeLessThanOrEqual(20)
      expect(vietnameseDiacritics.test(area.action.label)).toBe(false)
      expect(allowedChars.test(area.action.label)).toBe(true)
    }
  })

  it('normalizes trailing slashes and supports local mock LIFF base URLs', () => {
    const menuWithSlash = buildRichMenu(`${LIFF_BASE_URL}/`)
    expect(menuWithSlash.areas[0].action.uri).toBe(LIFF_BASE_URL)
    expect(menuWithSlash.areas[1].action.uri).toBe(`${LIFF_BASE_URL}?redirect=%2Fmember%2Fcheck-in`)

    const mockMenu = buildRichMenu('http://localhost:5173/liff')
    expect(mockMenu.areas[0].action.uri).toBe('http://localhost:5173/liff')
    expect(mockMenu.areas[2].action.uri).toBe(
      'http://localhost:5173/liff?redirect=%2Fmember%2Fworkout%2Fsessions'
    )
  })

  it('throws on invalid or empty liffBaseUrl', () => {
    expect(() => buildRichMenu('')).toThrow()
    expect(() => buildRichMenu('not-a-url')).toThrow()
  })
})
