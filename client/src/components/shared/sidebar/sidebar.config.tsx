import type { TFunction } from 'i18next'
import {
  LayoutDashboard,
  User,
  CreditCard,
  Dumbbell,
  TrendingUp,
  MessageSquare,
  Users,
  CheckSquare,
  CalendarDays,
  BookOpen,
  UtensilsCrossed,
  Newspaper,
} from 'lucide-react'
import type { NavSection, SubItem } from './sidebar.types'
import { getStaffNavSections, getOwnerNavSections } from './sidebar-admin.config'

export interface NavConfigParams {
  hasActiveSub?: boolean | null
  unreadTotal: number
  tMember: TFunction<'member'>
  tTrainer: TFunction<'trainer'>
  tStaff: TFunction<'staff'>
  tOwner: TFunction<'owner'>
  tCommon: TFunction<'common'>
  tChat: TFunction<'chat'>
}

export function getMemberNavSections({
  hasActiveSub,
  unreadTotal,
  tMember,
  tCommon,
  tChat,
}: NavConfigParams): NavSection[] {
  const childrenActive: SubItem[] = [
    { label: tMember('nav.current'), to: '/member/subscription/current' },
    { label: tMember('nav.renew'), to: '/member/subscription/renew' },
    { label: tMember('nav.history'), to: '/member/subscription/history' },
  ]
  const childrenNone: SubItem[] = [
    { label: tMember('nav.buy'), to: '/member/subscription/setup' },
  ]
  const childrenAll: SubItem[] = [
    { label: tMember('nav.current'), to: '/member/subscription/current' },
    { label: tMember('nav.buy'), to: '/member/subscription/setup' },
    { label: tMember('nav.renew'), to: '/member/subscription/renew' },
    { label: tMember('nav.history'), to: '/member/subscription/history' },
  ]
  let subscriptionChildren = childrenAll
  if (hasActiveSub === false) {
    subscriptionChildren = childrenNone
  } else if (hasActiveSub === true) {
    subscriptionChildren = childrenActive
  }
  const memberSubTo =
    hasActiveSub === false ? '/member/subscription/setup' : '/member/subscription/current'

  return [
    {
      items: [
        { label: tCommon('nav.dashboard'), to: '/member', icon: <LayoutDashboard size={18} /> },
        { label: tMember('nav.news'), to: '/member/news', icon: <Newspaper size={18} /> },
        {
          label: tChat('title', 'Tin nhắn'),
          to: '/member/chat',
          icon: <MessageSquare size={18} />,
          badge: unreadTotal > 0 ? unreadTotal : undefined,
        },
        {
          label: tMember('nav.subscriptionMenu'),
          to: memberSubTo,
          icon: <CreditCard size={18} />,
          children: subscriptionChildren,
        },
        {
          label: tMember('nav.workoutPlan'),
          to: '/member/workout/plan',
          icon: <BookOpen size={18} />,
          children: [
            { label: tMember('nav.workoutPlanSub'), to: '/member/workout/plan' },
            { label: tMember('nav.workoutCreate'), to: '/member/workout/builder' },
            { label: tMember('nav.workoutExercises'), to: '/member/workout/exercises' },
          ],
        },
        {
          label: tMember('nav.workoutSessions'),
          to: '/member/workout/sessions',
          icon: <CalendarDays size={18} />,
          children: [
            { label: tMember('nav.mySchedule'), to: '/member/workout/sessions' },
            { label: tMember('nav.createSession'), to: '/member/workout/create-session' },
            { label: tMember('nav.workoutHistory'), to: '/member/workout/history' },
          ],
        },
        {
          label: tMember('nav.nutrition', 'Dinh dưỡng'),
          to: '/member/nutrition',
          icon: <UtensilsCrossed size={18} />,
        },
        {
          label: tMember('nav.checkIn'),
          to: '/member/check-in',
          icon: <CheckSquare size={18} />,
          children: [
            { label: tMember('nav.scanQr'), to: '/member/check-in' },
            { label: tMember('nav.attendanceHistory'), to: '/member/attendance' },
          ],
        },
        { label: tMember('nav.progress'), to: '/member/progress', icon: <TrendingUp size={18} /> },
        {
          label: tMember('nav.feedback'),
          to: '/member/feedback',
          icon: <MessageSquare size={18} />,
          children: [
            { label: tMember('nav.feedbackMine'), to: '/member/feedback' },
            { label: tMember('nav.feedbackSend'), to: '/member/feedback/send' },
          ],
        },
        { label: tCommon('nav.profile'), to: '/member/profile', icon: <User size={18} /> },
      ],
    },
  ]
}

export function getTrainerNavSections({
  unreadTotal,
  tTrainer,
  tCommon,
  tChat,
}: NavConfigParams): NavSection[] {
  return [
    {
      items: [
        { label: tCommon('nav.dashboard'), to: '/trainer', icon: <LayoutDashboard size={18} /> },
        {
          label: tChat('title', 'Tin nhắn'),
          to: '/trainer/chat',
          icon: <MessageSquare size={18} />,
          badge: unreadTotal > 0 ? unreadTotal : undefined,
        },
        { label: tTrainer('nav.students'), to: '/trainer/students', icon: <Users size={18} /> },
        { label: tTrainer('nav.sessions'), to: '/trainer/sessions', icon: <CalendarDays size={18} /> },
        { label: tTrainer('nav.plans'), to: '/trainer/plans', icon: <BookOpen size={18} /> },
        {
          label: tTrainer('nav.nutritionPlans', 'Giáo án dinh dưỡng'),
          to: '/trainer/nutrition-plans',
          icon: <UtensilsCrossed size={18} />,
        },
        { label: tTrainer('nav.exercises'), to: '/trainer/exercises', icon: <Dumbbell size={18} /> },
        { label: tCommon('nav.profile'), to: '/trainer/profile', icon: <User size={18} /> },
      ],
    },
  ]
}

export function resolveNavSections({
  role,
  isOwnerInStaffMode,
  params,
}: {
  role?: string
  isOwnerInStaffMode: boolean
  params: NavConfigParams
}): NavSection[] {
  if (role === 'member') return getMemberNavSections(params)
  if (role === 'trainer') return getTrainerNavSections(params)
  if (role === 'staff' || isOwnerInStaffMode) return getStaffNavSections(params)
  if (role === 'owner') return getOwnerNavSections(params)
  return []
}
