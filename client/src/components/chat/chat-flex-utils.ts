import type { Tone } from '@/lib/variants'
import type {
  ChatFlexBox,
  ChatFlexButton,
  ChatFlexComponent,
  ChatFlexMessage,
  ChatFlexText,
} from '@/types/chat'

export interface FlexCardRow {
  label: string
  value: string
}

export interface FlexCardButton {
  label: string
  uri: string
  style: 'primary' | 'secondary' | 'link'
}

export interface FlexCardViewModel {
  brand: string
  badgeLabel: string | null
  badgeTone: Tone
  heroImageUrl: string | null
  title: string
  rows: FlexCardRow[]
  buttons: FlexCardButton[]
}

export type ResolvedFlexAction =
  | { kind: 'internal'; to: string }
  | { kind: 'external'; href: string }
  | null

// Ánh xạ màu nền/chữ chuẩn của FLEX_BADGE_TONES sang semantic Tone của <Badge>
const BADGE_BG_TO_TONE: Record<string, Tone> = {
  '#1a3326': 'success',
  '#42e09e': 'success',
  '#0c2838': 'info',
  '#7dd3fc': 'info',
  '#2e2107': 'warning',
  '#fcd34d': 'warning',
  '#2d1212': 'danger',
  '#ff6b6b': 'danger',
  '#1a2520': 'neutral',
  '#bbcabf': 'neutral',
}

function isFlexBox(node: ChatFlexComponent | undefined): node is ChatFlexBox {
  return Boolean(node && node.type === 'box' && Array.isArray(node.contents))
}

function isFlexText(node: ChatFlexComponent | undefined): node is ChatFlexText {
  return Boolean(node && node.type === 'text' && typeof node.text === 'string')
}

function isFlexButton(node: ChatFlexComponent | undefined): node is ChatFlexButton {
  return Boolean(
    node &&
      node.type === 'button' &&
      node.action &&
      node.action.type === 'uri' &&
      typeof node.action.uri === 'string' &&
      typeof node.action.label === 'string'
  )
}

function mapBadgeTone(badgeBox?: ChatFlexBox): Tone {
  if (!badgeBox) return 'neutral'
  const bg = badgeBox.backgroundColor?.toLowerCase()
  if (bg && BADGE_BG_TO_TONE[bg]) return BADGE_BG_TO_TONE[bg]

  const firstText = badgeBox.contents.find(isFlexText)
  const color = firstText?.color?.toLowerCase()
  if (color && BADGE_BG_TO_TONE[color]) return BADGE_BG_TO_TONE[color]

  return 'neutral'
}

/**
 * Bóc tách cấu trúc LineFlexMessage chuẩn RoGym thành ViewModel an toàn cho <ChatFlexBubble>
 */
export function extractFlexViewModel(flex: ChatFlexMessage): FlexCardViewModel | null {
  if (!flex || flex.type !== 'flex' || !flex.contents || flex.contents.type !== 'bubble') {
    return null
  }

  const bubble = flex.contents
  const headerContents = bubble.header?.contents ?? []
  const brandNode = headerContents.find(isFlexText)
  const badgeBox = headerContents.find(isFlexBox)
  const badgeTextNode = badgeBox?.contents.find(isFlexText)

  const bodyContents = bubble.body?.contents ?? []
  const titleNode = bodyContents.find(isFlexText)

  const rows: FlexCardRow[] = []
  for (const item of bodyContents) {
    if (!isFlexBox(item) || item.layout !== 'horizontal') continue
    const texts = item.contents.filter(isFlexText)
    if (texts.length >= 2) {
      rows.push({ label: texts[0].text, value: texts[1].text })
    }
  }

  const footerContents = bubble.footer?.contents ?? []
  const buttons: FlexCardButton[] = footerContents
    .filter(isFlexButton)
    .map((btn) => ({
      label: btn.action.label,
      uri: btn.action.uri,
      style: btn.style ?? 'primary',
    }))

  const heroImageUrl =
    bubble.hero?.type === 'image' && isSafeImageUrl(bubble.hero.url)
      ? bubble.hero.url
      : null

  return {
    brand: brandNode?.text || 'ROGYM',
    badgeLabel: badgeTextNode?.text ?? null,
    badgeTone: mapBadgeTone(badgeBox),
    heroImageUrl,
    title: titleNode?.text || flex.altText || 'ROGYM',
    rows,
    buttons,
  }
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function mapMemberPathForTrainer(path: string): string {
  if (path.startsWith('/member/workout/sessions')) return '/trainer/sessions'
  if (path.startsWith('/member/workout/plan')) return '/trainer/plans'
  if (path.startsWith('/member/nutrition')) return '/trainer/nutrition-plans'
  if (path.startsWith('/member/feedback')) return '/trainer/sessions'
  if (path.startsWith('/member/chat')) return '/trainer/chat'
  return path
}

/**
 * Chuẩn hóa URI trong Flex Button: chặn XSS/protocol nguy hiểm, tách LIFF redirect
 * về route SPA nội bộ và ánh xạ route phù hợp cho vai trò Trainer.
 */
export function resolveFlexActionUrl(uri: string, viewerRole?: string): ResolvedFlexAction {
  const raw = uri.trim()
  if (!raw) return null
  // Chặn protocol-relative và các scheme nguy hiểm
  if (raw.startsWith('//')) return null

  const applyRoleMapping = (internalPath: string): ResolvedFlexAction => {
    if (!internalPath.startsWith('/') || internalPath.startsWith('//')) return null
    const mapped =
      viewerRole === 'trainer' ? mapMemberPathForTrainer(internalPath) : internalPath
    return { kind: 'internal', to: mapped }
  }

  if (raw.startsWith('/')) {
    try {
      const dummy = new URL(raw, 'https://rogym.local')
      if (dummy.pathname === '/liff') {
        const redirect = dummy.searchParams.get('redirect')
        if (redirect) return applyRoleMapping(redirect)
      }
      return applyRoleMapping(`${dummy.pathname}${dummy.search}${dummy.hash}`)
    } catch {
      return null
    }
  }

  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }

    const redirect = parsed.searchParams.get('redirect')
    if (
      redirect &&
      redirect.startsWith('/') &&
      !redirect.startsWith('//') &&
      (parsed.pathname === '/liff' || parsed.hostname.endsWith('line.me'))
    ) {
      return applyRoleMapping(redirect)
    }

    if (
      typeof window !== 'undefined' &&
      parsed.origin === window.location.origin
    ) {
      return applyRoleMapping(`${parsed.pathname}${parsed.search}${parsed.hash}`)
    }

    return { kind: 'external', href: parsed.toString() }
  } catch {
    return null
  }
}
