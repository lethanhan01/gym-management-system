/**
 * RoGym LINE Rich Menu Automation Script
 * Synchronizes the single 3-zone Japanese Rich Menu (2500x1686) with LINE Messaging API.
 *
 * Usage:
 *   npm --prefix server run line:sync-rich-menu -- [--dry-run] [--image <path>]
 */
import * as fs from 'node:fs'
import * as path from 'node:path'
import * as dotenv from 'dotenv'
import sharp from 'sharp'
import { buildRichMenu, RICH_MENU_SIZE } from '../src/line-messaging/rich-menu.definition'

// Load environment configurations
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const MAX_IMAGE_BYTES = 1024 * 1024
const DEFAULT_IMAGE_PATH = path.resolve(__dirname, '../../docs/assets/line/rich-menu.jpg')

function sanitizeLog(value: unknown): string {
  return String(value).replace(/[\r\n\t]/g, ' ')
}

function resolveLiffBaseUrl(): string {
  const envLiffUrl = process.env.LINE_LIFF_URL || process.env.VITE_LIFF_URL
  const envLiffId = process.env.LINE_LIFF_ID || process.env.VITE_LIFF_ID

  if (envLiffUrl?.startsWith('http')) {
    return envLiffUrl.replace(/\/+$/, '')
  }

  if (envLiffId) {
    return `https://liff.line.me/${envLiffId}`
  }

  return 'https://liff.line.me/MOCK_LIFF_ID'
}

async function validateImage(imagePath: string): Promise<{ buffer: Buffer; contentType: string }> {
  if (!fs.existsSync(imagePath)) {
    throw new Error(
      `Image file not found at: ${sanitizeLog(imagePath)}. Run "npm --prefix server run line:build-rich-menu-image" first.`
    )
  }

  const buffer = fs.readFileSync(imagePath)
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error(
      `Image exceeds LINE 1 MB limit (${Math.round(buffer.length / 1024)} KB): ${sanitizeLog(imagePath)}`
    )
  }

  const meta = await sharp(buffer).metadata()
  if (meta.format !== 'jpeg' && meta.format !== 'png') {
    throw new Error(`Unsupported image format "${sanitizeLog(meta.format)}"; LINE requires JPEG or PNG.`)
  }

  if (meta.width !== RICH_MENU_SIZE.width || meta.height !== RICH_MENU_SIZE.height) {
    throw new Error(
      `Invalid image dimensions ${meta.width}x${meta.height}; expected ${RICH_MENU_SIZE.width}x${RICH_MENU_SIZE.height}.`
    )
  }

  return {
    buffer,
    contentType: meta.format === 'png' ? 'image/png' : 'image/jpeg',
  }
}

async function uploadImage(
  richMenuId: string,
  imageBuffer: Buffer,
  contentType: string,
  channelAccessToken: string
) {
  const uploadRes = await fetch(
    `https://api-data.line.me/v2/bot/richmenu/${encodeURIComponent(richMenuId)}/content`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${channelAccessToken}`,
        'Content-Type': contentType,
      },
      body: imageBuffer,
    }
  )

  if (!uploadRes.ok) {
    const uploadError = await uploadRes.text()
    throw new Error(
      `Image upload failed for ${sanitizeLog(richMenuId)} (${uploadRes.status}): ${sanitizeLog(uploadError)}`
    )
  }
}

async function main() {
  const args = process.argv.slice(2)
  const isDryRun = args.includes('--dry-run')
  const imageArgIdx = args.indexOf('--image')
  const imagePath =
    imageArgIdx >= 0 && args[imageArgIdx + 1]
      ? path.resolve(process.cwd(), args[imageArgIdx + 1])
      : DEFAULT_IMAGE_PATH

  console.log('====================================================')
  console.log('  RoGym LINE Rich Menu Sync Tool (2500x1686, JA)')
  console.log('====================================================\n')

  const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN
  const isMockEnabled = process.env.LINE_MOCK_ENABLED === 'true'
  const liffBaseUrl = resolveLiffBaseUrl()
  const payload = buildRichMenu(liffBaseUrl)

  console.log(`[Config] LIFF Base URL: ${sanitizeLog(liffBaseUrl)}`)
  console.log(`[Config] Image Path:    ${sanitizeLog(imagePath)}`)
  console.log(`[Config] Mock Mode:     ${isMockEnabled ? 'ENABLED' : 'DISABLED'}`)
  console.log(`[Config] Dry Run Mode:  ${isDryRun ? 'YES (No API Calls)' : 'NO'}`)

  const validatedImage = await validateImage(imagePath)
  console.log(
    `[Image]  Valid ${validatedImage.contentType} (${RICH_MENU_SIZE.width}x${RICH_MENU_SIZE.height}, ${Math.round(
      validatedImage.buffer.length / 1024
    )} KB)`
  )

  console.log('\n[Rich Menu Payload]:')
  console.log(JSON.stringify(payload, null, 2))

  if (isDryRun) {
    console.log('\n[Dry Run] Validation succeeded. Exiting without calling LINE API.')
    return
  }

  if (!channelAccessToken && !isMockEnabled) {
    throw new Error(
      'LINE_CHANNEL_ACCESS_TOKEN is missing. Set it in server/.env or run with --dry-run.'
    )
  }

  if (isMockEnabled) {
    console.log('\n[Mock Mode] Simulated Rich Menu creation and default assignment.')
    console.log('LINE_RICH_MENU_ID=richmenu-mock-001')
    return
  }

  const token = channelAccessToken!

  // shortcut: old rich menus on LINE are not auto-deleted; remove manually in LINE Official Account Manager or add --clean later
  // Step 1/3: Create Rich Menu
  console.log('\n[Step 1/3] Creating Rich Menu on LINE platform...')
  const createRes = await fetch('https://api.line.me/v2/bot/richmenu', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!createRes.ok) {
    throw new Error(
      `Failed to create Rich Menu (${createRes.status}): ${sanitizeLog(await createRes.text())}`
    )
  }

  const { richMenuId } = (await createRes.json()) as { richMenuId: string }
  console.log(`Created Rich Menu ID: ${sanitizeLog(richMenuId)}`)

  // Step 2/3: Upload Image
  console.log('\n[Step 2/3] Uploading Rich Menu image...')
  await uploadImage(richMenuId, validatedImage.buffer, validatedImage.contentType, token)
  console.log(`Uploaded image for Rich Menu ${sanitizeLog(richMenuId)}`)

  // Step 3/3: Set as Default Rich Menu for all users
  console.log('\n[Step 3/3] Setting Rich Menu as default for all users...')
  const defaultRes = await fetch(
    `https://api.line.me/v2/bot/user/all/richmenu/${encodeURIComponent(richMenuId)}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  )

  if (!defaultRes.ok) {
    throw new Error(
      `Failed to set default Rich Menu (${defaultRes.status}): ${sanitizeLog(await defaultRes.text())}`
    )
  }

  console.log('\n====================================================')
  console.log('  Rich Menu Synchronization Completed!')
  console.log(`  LINE_RICH_MENU_ID=${sanitizeLog(richMenuId)}`)
  console.log('====================================================')
}

void main().catch((err) => {
  console.error('[sync-rich-menu] Error:', err instanceof Error ? err.message : err)
  process.exit(1)
})
