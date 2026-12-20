import {
  BadgeTone,
  FLEX_BADGE_TONES,
  FLEX_THEME,
} from './line-flex-tokens'
import {
  FlexNewsCategory,
  FlexNutritionMealType,
  getFlexLocales,
  LineMessageLocale,
} from './line-flex-locales'

export { FlexNewsCategory, FlexNutritionMealType, LineMessageLocale }

export interface LineFlexText {
  type: 'text'
  text: string
  size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | '3xl' | '4xl' | '5xl'
  color?: string
  weight?: 'regular' | 'bold'
  flex?: number
  wrap?: boolean
  align?: 'start' | 'center' | 'end'
  margin?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
}

export interface LineFlexButton {
  type: 'button'
  action: {
    type: 'uri'
    label: string
    uri: string
  }
  style?: 'primary' | 'secondary' | 'link'
  color?: string
  height?: 'sm' | 'md'
  margin?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
}

export interface LineFlexSeparator {
  type: 'separator'
  margin?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  color?: string
}

export interface LineFlexBox {
  type: 'box'
  layout: 'horizontal' | 'vertical' | 'baseline'
  contents: LineFlexComponent[]
  spacing?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  margin?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  paddingAll?: string
  paddingTop?: string
  paddingBottom?: string
  paddingStart?: string
  paddingEnd?: string
  backgroundColor?: string
  cornerRadius?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  flex?: number
  alignItems?: 'flex-start' | 'center' | 'flex-end'
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly'
  borderWidth?: 'none' | 'light' | 'normal' | 'medium' | 'semi-bold' | 'bold'
  borderColor?: string
}

export interface LineFlexImage {
  type: 'image'
  url: string
  size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | '3xl' | '4xl' | '5xl' | 'full'
  aspectRatio?: string
  aspectMode?: 'cover' | 'fit'
  action?: {
    type: 'uri'
    label?: string
    uri: string
  }
}

export type LineFlexComponent =
  | LineFlexBox
  | LineFlexText
  | LineFlexButton
  | LineFlexSeparator
  | LineFlexImage

export interface LineFlexBubble {
  type: 'bubble'
  size?: 'nano' | 'micro' | 'kilo' | 'mega' | 'giga'
  header?: LineFlexBox
  hero?: LineFlexImage
  body?: LineFlexBox
  footer?: LineFlexBox
  styles?: {
    header?: { backgroundColor?: string }
    body?: { backgroundColor?: string }
    footer?: { backgroundColor?: string }
  }
}

export interface LineFlexMessage {
  type: 'flex'
  altText: string
  contents: LineFlexBubble
}

export interface FlexBubbleBaseParams {
  badgeTone: BadgeTone
  badgeLabel: string
  title: string
  rows: Array<{ label: string; value: string }>
  primaryButton: { label: string; uri: string }
  secondaryButton?: { label: string; uri: string }
  altText: string
  heroImageUrl?: string
  size?: 'nano' | 'micro' | 'kilo' | 'mega' | 'giga'
}

/**
 * Cắt chuỗi an toàn, đảm bảo không vượt quá độ dài tối đa
 */
function truncateText(text: string, maxLength: number): string {
  if (!text) return ''
  return text.length > maxLength ? text.slice(0, maxLength) : text
}

function formatLocalizedCurrency(val: number, locale: LineMessageLocale): string {
  if (locale === 'ja') {
    if (val < 0) {
      return `-¥${Math.abs(val).toLocaleString('ja-JP')}`
    }
    return `¥${val.toLocaleString('ja-JP')}`
  }
  return `${val.toLocaleString('vi-VN')} đ`
}

/**
 * Format số tiền theo định dạng tiền tệ của ngôn ngữ được chỉ định
 */
export function formatAmount(amount: string | number | undefined | null, locale: LineMessageLocale): string {
  if (amount === undefined || amount === null || amount === '') {
    return locale === 'ja' ? '¥0' : '0 đ'
  }

  const numericValue = typeof amount === 'number' ? amount : Number(amount)
  if (!Number.isFinite(numericValue) || Number.isNaN(numericValue)) {
    return typeof amount === 'number' ? (locale === 'ja' ? '¥0' : '0 đ') : String(amount)
  }

  return formatLocalizedCurrency(numericValue, locale)
}

/**
 * Tạo Box Badge trạng thái bo tròn góc theo tone định sẵn
 */
export function createFlexBadge(tone: BadgeTone, label: string): LineFlexBox {
  const badgeConfig = FLEX_BADGE_TONES[tone] || FLEX_BADGE_TONES.muted

  return {
    type: 'box',
    layout: 'horizontal',
    flex: 0,
    backgroundColor: badgeConfig.backgroundColor,
    cornerRadius: 'xxl',
    paddingTop: '2px',
    paddingBottom: '2px',
    paddingStart: '8px',
    paddingEnd: '8px',
    alignItems: 'center',
    justifyContent: 'center',
    contents: [
      {
        type: 'text',
        text: truncateText(label, 40),
        color: badgeConfig.textColor,
        size: 'xxs',
        weight: 'bold',
        flex: 0,
      },
    ],
  }
}

/**
 * Tạo hàng hiển thị Key-Value 2 cột (Flex 3:7)
 */
export function createKeyValueRow(label: string, value: string): LineFlexBox {
  return {
    type: 'box',
    layout: 'horizontal',
    spacing: 'sm',
    margin: 'sm',
    contents: [
      {
        type: 'text',
        text: label,
        color: FLEX_THEME.textMuted,
        size: 'sm',
        flex: 3,
        wrap: true,
      },
      {
        type: 'text',
        text: value || '—',
        color: FLEX_THEME.textPrimary,
        size: 'sm',
        weight: 'bold',
        flex: 7,
        wrap: true,
      },
    ],
  }
}

/**
 * Tạo nút bấm CTA Flex Message
 */
export function createFlexButton(
  label: string,
  uri: string,
  style: 'primary' | 'secondary' = 'primary'
): LineFlexButton {
  return {
    type: 'button',
    action: {
      type: 'uri',
      label: truncateText(label, 40),
      uri: uri || 'https://line.me',
    },
    style,
    color: style === 'primary' ? FLEX_THEME.brandGreen : FLEX_THEME.brandTeal,
    height: 'sm',
  }
}

/**
 * Khung nền tảng Bubble Card RoGym Dark Theme
 */
export function buildFlexBubbleBase(params: FlexBubbleBaseParams): LineFlexMessage {
  const footerContents: LineFlexComponent[] = [
    createFlexButton(params.primaryButton.label, params.primaryButton.uri, 'primary'),
  ]

  if (params.secondaryButton) {
    footerContents.push(
      createFlexButton(params.secondaryButton.label, params.secondaryButton.uri, 'secondary')
    )
  }

  const rowBoxes = params.rows.map((row) => createKeyValueRow(row.label, row.value))

  const bubble: LineFlexBubble = {
    type: 'bubble',
    size: params.size || 'kilo',
    styles: {
      header: { backgroundColor: FLEX_THEME.bgCard },
      body: { backgroundColor: FLEX_THEME.bgCard },
      footer: { backgroundColor: FLEX_THEME.bgCard },
    },
    header: {
      type: 'box',
      layout: 'horizontal',
      alignItems: 'center',
      justifyContent: 'space-between',
      contents: [
        {
          type: 'text',
          text: 'ROGYM',
          color: FLEX_THEME.brandGreen,
          weight: 'bold',
          size: 'sm',
          flex: 0,
        },
        createFlexBadge(params.badgeTone, params.badgeLabel),
      ],
    },
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'md',
      contents: [
        {
          type: 'text',
          text: params.title,
          weight: 'bold',
          size: 'lg',
          color: FLEX_THEME.textPrimary,
          wrap: true,
        },
        {
          type: 'separator',
          color: FLEX_THEME.borderSubtle,
          margin: 'md',
        },
        ...rowBoxes,
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: footerContents,
    },
  }

  if (params.heroImageUrl) {
    bubble.hero = {
      type: 'image',
      url: params.heroImageUrl,
      size: 'full',
      aspectRatio: '20:13',
      aspectMode: 'cover',
    }
  }

  return {
    type: 'flex',
    altText: truncateText(params.altText, 400),
    contents: bubble,
  }
}

// ==========================================
// 12 BUILDER FUNCTIONS CHI TIẾT (TỪ ĐIỂN LOCALES)
// ==========================================

/**
 * 1. Đặt lịch PT mới (training.created)
 */
export function buildTrainingBookingCreatedFlex(
  data: { sessionName?: string; when: string; trainerName: string; roomName: string },
  locale: LineMessageLocale,
  liffUrl: string,
  heroImageUrl?: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.trainingCreated
  const sessionName = data.sessionName || t.fallbacks.sessionName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const when = data.when || dict.common.defaultEmpty
  const roomName = data.roomName || dict.common.defaultEmpty

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ trainerName, when }),
    heroImageUrl,
    rows: [
      { label: t.labels.sessionName, value: sessionName },
      { label: t.labels.when, value: when },
      { label: t.labels.trainer, value: trainerName },
      { label: t.labels.room, value: roomName },
    ],
    primaryButton: {
      label: dict.common.detailButton,
      uri: liffUrl,
    },
  })
}

/**
 * 2. Đổi lịch PT (training.updated)
 */
export function buildTrainingBookingUpdatedFlex(
  data: { sessionName?: string; when: string; trainerName: string; roomName: string },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.trainingUpdated
  const sessionName = data.sessionName || t.fallbacks.sessionName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const when = data.when || dict.common.defaultEmpty
  const roomName = data.roomName || dict.common.defaultEmpty

  return buildFlexBubbleBase({
    badgeTone: 'info',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ trainerName, when }),
    rows: [
      { label: t.labels.sessionName, value: sessionName },
      { label: t.labels.when, value: when },
      { label: t.labels.trainer, value: trainerName },
      { label: t.labels.room, value: roomName },
    ],
    primaryButton: {
      label: dict.common.detailButton,
      uri: liffUrl,
    },
  })
}

/**
 * 3. Hủy lịch PT (training.cancelled)
 */
export function buildTrainingBookingCancelledFlex(
  data: { sessionName?: string; when: string; trainerName: string },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.trainingCancelled
  const sessionName = data.sessionName || t.fallbacks.sessionName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const when = data.when || dict.common.defaultEmpty

  return buildFlexBubbleBase({
    badgeTone: 'danger',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ trainerName, when }),
    rows: [
      { label: t.labels.sessionName, value: sessionName },
      { label: t.labels.when, value: when },
      { label: t.labels.trainer, value: trainerName },
    ],
    primaryButton: {
      label: dict.common.detailButton,
      uri: liffUrl,
    },
  })
}

/**
 * 4. Nhắc trước buổi tập (training.reminder)
 */
export function buildTrainingReminderFlex(
  data: { sessionName?: string; when: string; trainerName: string; roomName: string; reminderMinutes?: number },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.trainingReminder
  const reminderMinutes = data.reminderMinutes ?? 30
  const sessionName = data.sessionName || t.fallbacks.sessionName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const when = data.when || dict.common.defaultEmpty
  const roomName = data.roomName || dict.common.defaultEmpty

  return buildFlexBubbleBase({
    badgeTone: 'warning',
    badgeLabel: t.badge(reminderMinutes),
    title: t.title,
    altText: t.altText({ trainerName, minutes: reminderMinutes }),
    rows: [
      { label: t.labels.sessionName, value: sessionName },
      { label: t.labels.when, value: when },
      { label: t.labels.trainer, value: trainerName },
      { label: t.labels.room, value: roomName },
    ],
    primaryButton: {
      label: dict.common.detailButton,
      uri: liffUrl,
    },
  })
}

/**
 * 5. Đến giờ tập (training.starting)
 */
export function buildTrainingStartingFlex(
  data: { sessionName?: string; when: string; trainerName: string; roomName: string },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.trainingStarting
  const sessionName = data.sessionName || t.fallbacks.sessionName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const when = data.when || dict.common.defaultEmpty
  const roomName = data.roomName || dict.common.defaultEmpty

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ trainerName }),
    rows: [
      { label: t.labels.sessionName, value: sessionName },
      { label: t.labels.when, value: when },
      { label: t.labels.trainer, value: trainerName },
      { label: t.labels.room, value: roomName },
    ],
    primaryButton: {
      label: dict.common.detailButton,
      uri: liffUrl,
    },
  })
}

/**
 * 6. Hoàn thành buổi tập (training.completed)
 */
export function buildTrainingCompletedFlex(
  data: { sessionName?: string; when: string; trainerName: string; roomName?: string },
  locale: LineMessageLocale,
  reviewUrl: string,
  historyUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.trainingCompleted
  const sessionName = data.sessionName || t.fallbacks.sessionName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const when = data.when || dict.common.defaultEmpty

  const rows = [
    { label: t.labels.sessionName, value: sessionName },
    { label: t.labels.when, value: when },
    { label: t.labels.trainer, value: trainerName },
  ]

  if (data.roomName) {
    rows.push({ label: t.labels.room, value: data.roomName })
  }

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ trainerName }),
    rows,
    primaryButton: {
      label: t.buttons.review,
      uri: reviewUrl,
    },
    secondaryButton: {
      label: t.buttons.history,
      uri: historyUrl,
    },
  })
}

/**
 * 7. Điểm danh (attendance.checkin)
 */
export function buildAttendanceCheckinFlex(
  data: { checkinTime: string; branchName?: string },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.attendanceCheckin
  const checkinTime = data.checkinTime || dict.common.defaultEmpty
  const branchName = data.branchName || t.fallbacks.branchName

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText(),
    rows: [
      { label: t.labels.checkinTime, value: checkinTime },
      { label: t.labels.branch, value: branchName },
    ],
    primaryButton: {
      label: t.buttons.viewCardAndHistory,
      uri: liffUrl,
    },
  })
}

/**
 * 8. Nhắc hết hạn gói (subscription.expiring_soon)
 */
export function buildSubscriptionExpiringFlex(
  data: { packageName: string; endDate: string },
  locale: LineMessageLocale,
  renewUrl: string,
  detailUrl?: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.subscriptionExpiring
  const packageName = data.packageName || t.fallbacks.packageName
  const endDate = data.endDate || dict.common.defaultEmpty

  return buildFlexBubbleBase({
    badgeTone: 'warning',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ packageName, endDate }),
    rows: [
      { label: t.labels.packageName, value: packageName },
      { label: t.labels.endDate, value: endDate },
    ],
    primaryButton: {
      label: t.buttons.renew,
      uri: renewUrl,
    },
    secondaryButton: detailUrl
      ? {
          label: t.buttons.detail,
          uri: detailUrl,
        }
      : undefined,
  })
}

/**
 * 9. Thanh toán thành công (payment.success)
 */
export function buildPaymentSuccessFlex(
  data: {
    packageName: string
    amount: string | number
    paymentMethod?: string
    paymentCode?: string
    paidAt?: string
  },
  locale: LineMessageLocale,
  liffUrl: string,
  heroImageUrl?: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.paymentSuccess
  const packageName = data.packageName || t.fallbacks.packageName
  const formattedAmount = formatAmount(data.amount, locale)
  const paymentMethod = data.paymentMethod || t.fallbacks.paymentMethod
  const paymentCode = data.paymentCode || t.fallbacks.paymentCode

  const rows = [
    { label: t.labels.packageName, value: packageName },
    { label: t.labels.amount, value: formattedAmount },
    { label: t.labels.paymentMethod, value: paymentMethod },
    { label: t.labels.paymentCode, value: paymentCode },
  ]

  if (data.paidAt) {
    rows.push({ label: t.labels.paidAt, value: data.paidAt })
  }

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ packageName }),
    heroImageUrl,
    rows,
    primaryButton: {
      label: t.buttons.detail,
      uri: liffUrl,
    },
  })
}

/**
 * 10. Phản hồi góp ý (feedback.responded)
 */
export function buildFeedbackRespondedFlex(
  data: {
    feedbackTitle?: string
    feedbackContent?: string
    responseContent?: string
    respondedAt: string
    responderName?: string
  },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.feedbackResponded
  const feedbackTitle = data.feedbackTitle || t.fallbacks.feedbackTitle
  const respondedAt = data.respondedAt || dict.common.defaultEmpty

  const rows = [
    { label: t.labels.feedbackTitle, value: feedbackTitle },
    { label: t.labels.respondedAt, value: respondedAt },
  ]

  if (data.responderName) {
    rows.push({ label: t.labels.responderName, value: data.responderName })
  }

  return buildFlexBubbleBase({
    badgeTone: 'info',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText(),
    rows,
    primaryButton: {
      label: t.buttons.view,
      uri: liffUrl,
    },
  })
}

/**
 * 11. Webhook Welcome (follow)
 */
export function buildWelcomeFlex(
  locale: LineMessageLocale,
  liffUrl: string,
  heroImageUrl?: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.welcome

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText(),
    heroImageUrl,
    rows: [
      {
        label: t.labels.guide,
        value: t.guideText,
      },
    ],
    primaryButton: {
      label: t.buttons.openApp,
      uri: liffUrl,
    },
  })
}

/**
 * 12. Webhook Auto-help (message)
 */
export function buildHelpAutoReplyFlex(
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.helpAutoReply

  return buildFlexBubbleBase({
    badgeTone: 'muted',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText(),
    rows: [
      {
        label: t.labels.notice,
        value: t.noticeText,
      },
    ],
    primaryButton: {
      label: t.buttons.openApp,
      uri: liffUrl,
    },
  })
}

export interface MacroSummaryInput {
  calories?: number | null
  proteinG?: number | null
  carbsG?: number | null
  fatG?: number | null
  waterMl?: number | null
}

/**
 * Chuẩn hóa chuỗi tóm tắt chỉ tiêu năng lượng & macro cho Flex Card (LINE + Web Chat)
 */
export function formatMacroSummary(input: MacroSummaryInput): string | undefined {
  const parts: string[] = []
  if (input.calories != null && Number.isFinite(input.calories)) {
    parts.push(`${input.calories} kcal`)
  }
  if (input.proteinG != null && Number.isFinite(input.proteinG)) {
    parts.push(`P ${input.proteinG}g`)
  }
  if (input.carbsG != null && Number.isFinite(input.carbsG)) {
    parts.push(`C ${input.carbsG}g`)
  }
  if (input.fatG != null && Number.isFinite(input.fatG)) {
    parts.push(`F ${input.fatG}g`)
  }
  if (input.waterMl != null && Number.isFinite(input.waterMl)) {
    parts.push(`${input.waterMl} ml`)
  }
  return parts.length > 0 ? parts.join(' · ') : undefined
}

/**
 * 13. Gán giáo án tập luyện mới (workout_plan.assigned)
 */
export function buildWorkoutPlanAssignedFlex(
  data: {
    planName: string
    trainerName: string
    startDate: string
    daysPerWeek?: number
    notes?: string | null
  },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.workoutPlanAssigned
  const planName = data.planName || t.fallbacks.planName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const startDate = data.startDate || dict.common.defaultEmpty

  const rows: Array<{ label: string; value: string }> = [
    { label: t.labels.planName, value: planName },
    { label: t.labels.trainer, value: trainerName },
    { label: t.labels.startDate, value: startDate },
  ]

  if (data.daysPerWeek && data.daysPerWeek > 0) {
    rows.push({ label: t.labels.daysPerWeek, value: t.daysUnit(data.daysPerWeek) })
  }
  if (data.notes?.trim()) {
    rows.push({ label: t.labels.notes, value: truncateText(data.notes.trim(), 200) })
  }

  return buildFlexBubbleBase({
    badgeTone: 'success',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ planName, trainerName }),
    rows,
    primaryButton: {
      label: t.buttons.viewPlan,
      uri: liffUrl,
    },
  })
}

export type FlexNutritionGoalType =
  | 'fat_loss'
  | 'muscle_gain'
  | 'maintenance'
  | 'athletic'
  | 'custom'

/**
 * 14. Gán hoặc chia sẻ giáo án dinh dưỡng (nutrition_plan.assigned / shared)
 */
export function buildNutritionPlanAssignedFlex(
  data: {
    mode: 'assigned' | 'shared'
    planName: string
    goalType: FlexNutritionGoalType
    trainerName: string
    startDate?: string
    mealCount?: number
    macros?: MacroSummaryInput
    notes?: string | null
    ctaKind?: 'nutrition' | 'chat'
  },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.nutritionPlanAssigned
  const planName = data.planName || t.fallbacks.planName
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const goalLabel = t.goalLabels[data.goalType] ?? t.goalLabels.custom
  const macroText = data.macros ? formatMacroSummary(data.macros) : undefined

  const rows: Array<{ label: string; value: string }> = [
    { label: t.labels.planName, value: planName },
    { label: t.labels.goal, value: goalLabel },
  ]

  if (macroText) {
    rows.push({ label: t.labels.dailyTargets, value: macroText })
  }
  if (data.mealCount != null && data.mealCount > 0) {
    rows.push({ label: t.labels.mealCount, value: t.mealsUnit(data.mealCount) })
  }
  rows.push({ label: t.labels.trainer, value: trainerName })
  if (data.startDate) {
    rows.push({ label: t.labels.startDate, value: data.startDate })
  }
  if (data.notes?.trim()) {
    rows.push({ label: t.labels.notes, value: truncateText(data.notes.trim(), 240) })
  }

  const isAssigned = data.mode === 'assigned'
  const ctaKind = data.ctaKind ?? (isAssigned ? 'nutrition' : 'chat')

  return buildFlexBubbleBase({
    badgeTone: isAssigned ? 'success' : 'info',
    badgeLabel: t.badge,
    title: isAssigned ? t.titleAssigned : t.titleShared,
    altText: isAssigned
      ? t.altTextAssigned({ planName, trainerName })
      : t.altTextShared({ planName, trainerName }),
    rows,
    primaryButton: {
      label: ctaKind === 'nutrition' ? t.buttons.viewPlan : t.buttons.openChat,
      uri: liffUrl,
    },
  })
}

/**
 * 15. Tư vấn dinh dưỡng trực tiếp từ PT (nutrition.consultation)
 */
export function buildNutritionAdviceFlex(
  data: {
    topic: string
    advice: string
    trainerName: string
    macros?: MacroSummaryInput
    hasActiveNutritionPlan?: boolean
  },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.nutritionAdvice
  const topic = data.topic?.trim() || t.fallbacks.topic
  const trainerName = data.trainerName || t.fallbacks.trainerName
  const macroText = data.macros ? formatMacroSummary(data.macros) : undefined

  const rows: Array<{ label: string; value: string }> = [
    { label: t.labels.topic, value: truncateText(topic, 120) },
  ]

  if (macroText) {
    rows.push({ label: t.labels.dailyTargets, value: macroText })
  }
  rows.push({ label: t.labels.advice, value: truncateText(data.advice.trim(), 400) })
  rows.push({ label: t.labels.trainer, value: trainerName })

  return buildFlexBubbleBase({
    badgeTone: 'info',
    badgeLabel: t.badge,
    title: t.title,
    altText: t.altText({ topic, trainerName }),
    rows,
    primaryButton: {
      label: data.hasActiveNutritionPlan ? t.buttons.openNutrition : t.buttons.openChat,
      uri: liffUrl,
    },
  })
}

export interface FlexNutritionMealItemInput {
  foodName: string
  quantity: number
  unit: string
}

const COMPACT_MEAL_UNITS = new Set(['g', 'ml', 'kg', 'l'])
const MAX_FLEX_MEAL_ITEMS = 8
const MAIN_MEAL_TYPES = new Set<FlexNutritionMealType>(['breakfast', 'lunch', 'dinner'])

function formatFlexMealItemQtyUnit(quantity: number, unit: string): string {
  const numStr = Number.isInteger(quantity)
    ? String(quantity)
    : Number(quantity.toFixed(2)).toString()
  const cleanUnit = unit.trim()
  if (!cleanUnit) return numStr
  return COMPACT_MEAL_UNITS.has(cleanUnit.toLowerCase())
    ? `${numStr}${cleanUnit}`
    : `${numStr} ${cleanUnit}`
}

function formatFlexMealItemsLines(
  items: FlexNutritionMealItemInput[] | undefined,
  portion: string | null | undefined,
  moreItemsLabel: (count: number) => string
): string | undefined {
  const validItems = (items ?? []).filter((item) => item.foodName?.trim())
  if (validItems.length > 0) {
    const visible = validItems.slice(0, MAX_FLEX_MEAL_ITEMS)
    const lines = visible.map(
      (item, idx) =>
        `${idx + 1}. ${item.foodName.trim()} — ${formatFlexMealItemQtyUnit(item.quantity, item.unit)}`
    )
    const overflow = validItems.length - visible.length
    if (overflow > 0) {
      lines.push(moreItemsLabel(overflow))
    }
    return truncateText(lines.join('\n'), 500)
  }

  const trimmedPortion = portion?.trim()
  return trimmedPortion ? truncateText(trimmedPortion, 200) : undefined
}

/**
 * 16. Gửi thực đơn dinh dưỡng từng bữa (nutrition.meal_reminder — Cron & PT gửi thủ công)
 */
export function buildNutritionMealReminderFlex(
  data: {
    mealType: FlexNutritionMealType
    mealName: string
    macros?: MacroSummaryInput
    items?: FlexNutritionMealItemInput[]
    portion?: string | null
    notes?: string | null
  },
  locale: LineMessageLocale,
  liffUrl: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.nutritionMealReminder
  const mealName = truncateText(data.mealName?.trim() || t.fallbacks.mealName, 120)
  const mealTypeLabel = t.mealTypeLabels[data.mealType] ?? t.mealTypeLabels.breakfast
  const badgeLabel = t.mealTypeBadges[data.mealType] ?? t.mealTypeBadges.breakfast
  const macroText = data.macros
    ? formatMacroSummary({
        calories: data.macros.calories,
        proteinG: data.macros.proteinG,
        carbsG: data.macros.carbsG,
        fatG: data.macros.fatG,
      })
    : undefined
  const menuText = formatFlexMealItemsLines(data.items, data.portion, t.moreItems)

  const rows: Array<{ label: string; value: string }> = []
  if (macroText) {
    rows.push({ label: t.labels.macros, value: macroText })
  }
  if (menuText) {
    rows.push({ label: t.labels.menu, value: menuText })
  }
  if (data.notes?.trim()) {
    rows.push({ label: t.labels.notes, value: truncateText(data.notes.trim(), 240) })
  }

  return buildFlexBubbleBase({
    badgeTone: MAIN_MEAL_TYPES.has(data.mealType) ? 'success' : 'info',
    badgeLabel,
    title: mealName,
    altText: t.altText({ mealTypeLabel, mealName }),
    rows,
    primaryButton: {
      label: t.buttons.viewPlan,
      uri: liffUrl,
    },
  })
}

export interface FlexNewsPublishedInput {
  title: string
  summary: string
  category: FlexNewsCategory
  publishedAt: string
}

const NEWS_CATEGORY_BADGE_TONE: Record<FlexNewsCategory, BadgeTone> = {
  promotion: 'warning',
  gym_announcement: 'info',
  fitness_news: 'success',
  training_nutrition: 'success',
  event: 'warning',
}

/**
 * 17. Thông báo tin tức mới xuất bản (news.published — Multicast tới hội viên)
 */
export function buildNewsPublishedFlex(
  data: FlexNewsPublishedInput,
  locale: LineMessageLocale,
  liffUrl: string,
  heroImageUrl?: string
): LineFlexMessage {
  const dict = getFlexLocales(locale)
  const t = dict.newsPublished
  const badgeLabel = t.categoryBadges[data.category] ?? t.categoryBadges.gym_announcement
  const badgeTone = NEWS_CATEGORY_BADGE_TONE[data.category] ?? 'info'
  const title = truncateText(data.title?.trim() || t.fallbacks.title, 120)
  const summary = truncateText(data.summary?.trim() || t.fallbacks.summary, 220)

  const rows: Array<{ label: string; value: string }> = [
    { label: t.labels.summary, value: summary },
  ]
  if (data.publishedAt?.trim()) {
    rows.push({ label: t.labels.publishedAt, value: data.publishedAt.trim() })
  }

  return buildFlexBubbleBase({
    badgeTone,
    badgeLabel,
    title,
    altText: t.altText({ categoryLabel: badgeLabel, title }),
    rows,
    heroImageUrl,
    primaryButton: {
      label: t.buttons.readNow,
      uri: liffUrl,
    },
  })
}
