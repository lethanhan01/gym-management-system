/**
 * Build LINE Rich Menu image (2500x1686 JPEG, < 1 MB, Japanese-only).
 * Composes user's real gym photo, RoGym logo, FE asset tiles, and Lucide icons.
 *
 * Usage:
 *   npm --prefix server run line:build-rich-menu-image
 */
import * as fs from 'node:fs'
import * as path from 'node:path'
import sharp from 'sharp'
import { RICH_MENU_SIZE } from '../src/line-messaging/rich-menu.definition'

const { width: WIDTH, height: HEIGHT } = RICH_MENU_SIZE
const MAX_LINE_BYTES = 1024 * 1024
const TARGET_MAX_BYTES = 900 * 1024

const REPO_ROOT = path.resolve(__dirname, '../..')
const BG_IMAGE_PATH = path.join(REPO_ROOT, 'server/assets/richmenu.jpg')
const LOGO_PATH = path.join(REPO_ROOT, 'client/src/assets/rogym_logo.svg')
const TILE_CHECKIN_BG = path.join(REPO_ROOT, 'client/src/assets/package-gallery/package-strength.jpg')
const TILE_SCHEDULE_BG = path.join(REPO_ROOT, 'client/src/assets/package-gallery/package-cardio.jpg')
const OUTPUT_PATH = path.join(REPO_ROOT, 'docs/assets/line/rich-menu.jpg')

// SVG paths copied verbatim from lucide-react@0.577.0 (ISC License) used in client/
const LUCIDE_LOGIN_SVG = (size: number) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"
  fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m10 17 5-5-5-5" />
  <path d="M15 12H3" />
  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
</svg>`

const LUCIDE_QRCODE_SVG = (size: number) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"
  fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect width="5" height="5" x="3" y="3" rx="1" />
  <rect width="5" height="5" x="16" y="3" rx="1" />
  <rect width="5" height="5" x="3" y="16" rx="1" />
  <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
  <path d="M21 21v.01" />
  <path d="M12 7v3a2 2 0 0 1-2 2H7" />
  <path d="M3 12h.01" />
  <path d="M12 3h.01" />
  <path d="M12 16v.01" />
  <path d="M16 12h1" />
  <path d="M21 12v.01" />
  <path d="M12 21v-1" />
</svg>`

const LUCIDE_CALENDAR_DAYS_SVG = (size: number) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"
  fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 2v4" />
  <path d="M16 2v4" />
  <rect width="18" height="18" x="3" y="4" rx="2" />
  <path d="M3 10h18" />
  <path d="M8 14h.01" />
  <path d="M12 14h.01" />
  <path d="M16 14h.01" />
  <path d="M8 18h.01" />
  <path d="M12 18h.01" />
  <path d="M16 18h.01" />
</svg>`

interface FontConfig {
  font: string
  fontfile?: string
}

function resolveJapaneseFont(): FontConfig {
  const candidates: FontConfig[] = [
    ...(process.env.RICH_MENU_FONT_FILE
      ? [{ font: 'Noto Sans JP Bold', fontfile: process.env.RICH_MENU_FONT_FILE }]
      : []),
    { font: 'Noto Sans JP Bold', fontfile: 'C:/Windows/Fonts/NotoSansJP-VF.ttf' },
    { font: 'Yu Gothic Bold', fontfile: 'C:/Windows/Fonts/YuGothB.ttc' },
    { font: 'Meiryo Bold', fontfile: 'C:/Windows/Fonts/meiryob.ttc' },
  ]

  for (const candidate of candidates) {
    if (candidate.fontfile && fs.existsSync(candidate.fontfile)) {
      return candidate
    }
  }

  // shortcut: falls back to system sans-serif on non-Windows hosts without RICH_MENU_FONT_FILE
  return { font: 'sans-serif Bold' }
}

async function renderText(label: string, dpi: number, fontCfg: FontConfig) {
  const buf = await sharp({
    text: {
      text: `<span foreground="#ffffff" weight="bold">${label}</span>`,
      font: fontCfg.font,
      fontfile: fontCfg.fontfile,
      rgba: true,
      dpi,
    },
  })
    .png()
    .toBuffer()

  const meta = await sharp(buf).metadata()
  return {
    buffer: buf,
    width: meta.width ?? 0,
    height: meta.height ?? 0,
  }
}

async function buildPhotoTile(imagePath: string, tileW: number, tileH: number, radius: number) {
  const maskSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tileW}" height="${tileH}">
      <rect x="0" y="0" width="${tileW}" height="${tileH}" rx="${radius}" ry="${radius}" fill="#ffffff" />
    </svg>`
  )

  const overlaySvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tileW}" height="${tileH}">
      <defs>
        <linearGradient id="tileShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050f0a" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#050f0a" stop-opacity="0.62" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${tileW}" height="${tileH}" rx="${radius}" ry="${radius}" fill="url(#tileShade)" />
      <rect x="2" y="2" width="${tileW - 4}" height="${tileH - 4}" rx="${radius - 2}" ry="${radius - 2}"
        fill="none" stroke="#ffffff" stroke-opacity="0.38" stroke-width="4" />
    </svg>`
  )

  const cropped = await sharp(imagePath)
    .resize(tileW, tileH, { fit: 'cover', position: 'centre' })
    .ensureAlpha()
    .composite([{ input: overlaySvg, blend: 'over' }])
    .png()
    .toBuffer()

  return sharp(cropped)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer()
}

function assertInputsExist() {
  for (const filePath of [BG_IMAGE_PATH, LOGO_PATH, TILE_CHECKIN_BG, TILE_SCHEDULE_BG]) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing required asset: ${filePath}`)
    }
  }
}

async function main() {
  assertInputsExist()
  const fontCfg = resolveJapaneseFont()

  // 1. Nền toàn menu + lớp gradient tối
  const bgGradientSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <defs>
        <linearGradient id="bgShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050f0a" stop-opacity="0.40" />
          <stop offset="50%" stop-color="#050f0a" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#050f0a" stop-opacity="0.74" />
        </linearGradient>
      </defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgShade)" />
    </svg>`
  )

  // 2. Logo RoGym đặt giữa phía trên
  const logoBuf = await sharp(LOGO_PATH, { density: 180 })
    .resize({ height: 300, fit: 'inside' })
    .png()
    .toBuffer()
  const logoMeta = await sharp(logoBuf).metadata()
  const logoW = logoMeta.width ?? 330
  const logoH = logoMeta.height ?? 300
  const logoCenterY = 245

  // Huy hiệu tròn trắng mờ để logo tối nổi rõ trên nền phòng gym tối
  const badgeSize = 370
  const logoBadgeSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${badgeSize}" height="${badgeSize}">
      <circle cx="${badgeSize / 2}" cy="${badgeSize / 2}" r="${badgeSize / 2 - 4}"
        fill="#ffffff" fill-opacity="0.90" stroke="#3aaa82" stroke-width="5" />
    </svg>`
  )

  // 3. Nút pill vùng 1 (ログイン)
  const pillW = 1320
  const pillH = 230
  const pillX = Math.round((WIDTH - pillW) / 2)
  const pillY = 485
  const pillSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pillW}" height="${pillH}">
      <defs>
        <linearGradient id="pillFill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#276e57" />
          <stop offset="50%" stop-color="#358a6f" />
          <stop offset="100%" stop-color="#24634e" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="${pillW - 8}" height="${pillH - 8}" rx="${(pillH - 8) / 2}" ry="${(pillH - 8) / 2}"
        fill="url(#pillFill)" stroke="#ffffff" stroke-opacity="0.78" stroke-width="6" />
    </svg>`
  )

  const loginIconSize = 104
  const loginIconBuf = await sharp(Buffer.from(LUCIDE_LOGIN_SVG(loginIconSize))).png().toBuffer()
  const loginText = await renderText('ログイン', 560, fontCfg)
  const pillGap = 44
  const pillContentW = loginIconSize + pillGap + loginText.width
  const pillContentStartX = Math.round((WIDTH - pillContentW) / 2)
  const pillCenterY = pillY + Math.round(pillH / 2)

  // 4. Hai ô ảnh phía dưới (チェックイン / スケジュール)
  const tileW = 1130
  const tileH = 723
  const tileY = 903
  const tileLeftX = 60
  const tileRightX = 1310
  const tileRadius = 56

  const [checkInTile, scheduleTile] = await Promise.all([
    buildPhotoTile(TILE_CHECKIN_BG, tileW, tileH, tileRadius),
    buildPhotoTile(TILE_SCHEDULE_BG, tileW, tileH, tileRadius),
  ])

  const tileIconSize = 230
  const [qrIconBuf, calIconBuf, checkInText, scheduleText] = await Promise.all([
    sharp(Buffer.from(LUCIDE_QRCODE_SVG(tileIconSize))).png().toBuffer(),
    sharp(Buffer.from(LUCIDE_CALENDAR_DAYS_SVG(tileIconSize))).png().toBuffer(),
    renderText('チェックイン', 500, fontCfg),
    renderText('スケジュール', 500, fontCfg),
  ])

  const leftCenterX = tileLeftX + Math.round(tileW / 2)
  const rightCenterX = tileRightX + Math.round(tileW / 2)
  const tileIconTop = 1055
  const tileLabelCenterY = 1455

  const composed = sharp(BG_IMAGE_PATH)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .composite([
      { input: bgGradientSvg, top: 0, left: 0 },
      {
        input: logoBadgeSvg,
        top: Math.round(logoCenterY - badgeSize / 2),
        left: Math.round(WIDTH / 2 - badgeSize / 2),
      },
      {
        input: logoBuf,
        top: Math.round(logoCenterY - logoH / 2),
        left: Math.round(WIDTH / 2 - logoW / 2),
      },
      { input: pillSvg, top: pillY, left: pillX },
      {
        input: loginIconBuf,
        top: Math.round(pillCenterY - loginIconSize / 2),
        left: pillContentStartX,
      },
      {
        input: loginText.buffer,
        top: Math.round(pillCenterY - loginText.height / 2),
        left: pillContentStartX + loginIconSize + pillGap,
      },
      { input: checkInTile, top: tileY, left: tileLeftX },
      { input: scheduleTile, top: tileY, left: tileRightX },
      {
        input: qrIconBuf,
        top: tileIconTop,
        left: Math.round(leftCenterX - tileIconSize / 2),
      },
      {
        input: checkInText.buffer,
        top: Math.round(tileLabelCenterY - checkInText.height / 2),
        left: Math.round(leftCenterX - checkInText.width / 2),
      },
      {
        input: calIconBuf,
        top: tileIconTop,
        left: Math.round(rightCenterX - tileIconSize / 2),
      },
      {
        input: scheduleText.buffer,
        top: Math.round(tileLabelCenterY - scheduleText.height / 2),
        left: Math.round(rightCenterX - scheduleText.width / 2),
      },
    ])

  const composedPng = await composed.png().toBuffer()

  // 5. Nén JPEG mozjpeg, hạ dần quality để luôn < 900 KB (ngưỡng LINE là 1 MB)
  let outputBuffer: Buffer | null = null
  let chosenQuality = 90
  for (let quality = 90; quality >= 50; quality -= 5) {
    const candidate = await sharp(composedPng).jpeg({ quality, mozjpeg: true }).toBuffer()
    if (candidate.length <= TARGET_MAX_BYTES) {
      outputBuffer = candidate
      chosenQuality = quality
      break
    }
    outputBuffer = candidate
    chosenQuality = quality
  }

  if (!outputBuffer || outputBuffer.length > MAX_LINE_BYTES) {
    const actualKB = outputBuffer ? Math.round(outputBuffer.length / 1024) : 0
    throw new Error(`Output JPEG exceeds LINE 1 MB limit (${actualKB} KB)`)
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true })
  fs.writeFileSync(OUTPUT_PATH, outputBuffer)

  const outMeta = await sharp(outputBuffer).metadata()
  console.log(
    `Built ${path.relative(REPO_ROOT, OUTPUT_PATH)} (${outMeta.width}x${outMeta.height}, ${Math.round(
      outputBuffer.length / 1024
    )} KB, quality=${chosenQuality}, font=${fontCfg.font})`
  )
}

void main().catch((err) => {
  console.error('[build-rich-menu-image] Failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
