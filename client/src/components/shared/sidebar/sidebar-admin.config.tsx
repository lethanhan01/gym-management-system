import {
  User,
  Building2,
  ClipboardCheck,
  CheckSquare,
  Wrench,
  Package,
  Shield,
  BarChart3,
  CalendarDays,
  RotateCcw,
  UserPlus,
  Users,
  MessageSquare,
  LayoutDashboard,
  Tag,
  Newspaper,
} from 'lucide-react'
import type { NavSection } from './sidebar.types'
import type { NavConfigParams } from './sidebar.config'

export function getStaffNavSections({
  tStaff,
  tCommon,
}: NavConfigParams): NavSection[] {
  return [
    {
      items: [
        { label: tCommon('nav.dashboard'), to: '/staff', icon: <LayoutDashboard size={18} /> },
      ],
    },
    {
      label: tStaff('nav.sectionMembers'),
      items: [
        { label: tStaff('nav.members'), to: '/staff/members', icon: <Users size={18} /> },
        { label: tStaff('nav.registerMember'), to: '/staff/members/register', icon: <User size={18} /> },
        { label: tStaff('nav.renewal'), to: '/staff/renewal', icon: <RotateCcw size={18} /> },
        { label: tStaff('nav.promotions'), to: '/staff/promotions', icon: <Tag size={18} /> },
        { label: tStaff('nav.news'), to: '/staff/news', icon: <Newspaper size={18} /> },
        { label: tStaff('nav.checkIn'), to: '/staff/check-in', icon: <CheckSquare size={18} /> },
      ],
    },
    {
      label: tStaff('nav.sectionFacility'),
      items: [
        { label: tStaff('nav.facility'), to: '/staff/facility', icon: <Building2 size={18} /> },
        { label: tStaff('nav.equipment'), to: '/staff/equipment', icon: <Wrench size={18} /> },
      ],
    },
    {
      label: tStaff('nav.sectionOperations'),
      items: [
        { label: tStaff('nav.feedback'), to: '/staff/feedback', icon: <MessageSquare size={18} /> },
      ],
    },
    {
      label: tStaff('nav.sectionPersonal'),
      items: [
        { label: tStaff('nav.schedule'), to: '/staff/schedules', icon: <CalendarDays size={18} /> },
        { label: tStaff('nav.attendance'), to: '/staff/attendance', icon: <ClipboardCheck size={18} /> },
        { label: tCommon('nav.profile'), to: '/staff/profile', icon: <User size={18} /> },
      ],
    },
  ]
}

export function getOwnerNavSections({
  tOwner,
  tCommon,
}: NavConfigParams): NavSection[] {
  return [
    {
      items: [
        { label: tCommon('nav.dashboard'), to: '/owner', icon: <LayoutDashboard size={18} /> },
      ],
    },
    {
      label: tOwner('nav.sectionStaff'),
      items: [
        { label: tOwner('nav.staff'), to: '/owner/staff', icon: <Users size={18} /> },
        { label: tOwner('nav.addStaff'), to: '/owner/staff/new', icon: <UserPlus size={18} /> },
        { label: tOwner('nav.schedules'), to: '/owner/staff/schedules', icon: <CalendarDays size={18} /> },
      ],
    },
    {
      label: tOwner('nav.sectionBusiness'),
      items: [
        { label: tOwner('nav.packages'), to: '/owner/packages', icon: <Package size={18} /> },
        { label: tOwner('nav.promotions'), to: '/owner/promotions', icon: <Tag size={18} /> },
        { label: tOwner('nav.news'), to: '/owner/news', icon: <Newspaper size={18} /> },
        { label: tOwner('nav.feedback'), to: '/owner/feedback', icon: <MessageSquare size={18} /> },
        {
          label: tOwner('nav.reports'),
          to: '/owner/revenue',
          icon: <BarChart3 size={18} />,
          children: [
            { label: tOwner('nav.revenue'), to: '/owner/revenue' },
            { label: tOwner('nav.invoices'), to: '/owner/reports/transaction-invoices' },
            { label: tOwner('nav.performance'), to: '/owner/reports/employee-performance' },
          ],
        },
      ],
    },
    {
      label: tOwner('nav.sectionFacility'),
      items: [
        { label: tOwner('nav.equipment'), to: '/owner/equipment', icon: <Wrench size={18} /> },
      ],
    },
    {
      label: tOwner('nav.sectionSystem'),
      items: [
        {
          label: tOwner('nav.rbac'),
          to: '/owner/rbac/groups',
          icon: <Shield size={18} />,
          children: [
            { label: tOwner('nav.rbacGroups'), to: '/owner/rbac/groups' },
            { label: tOwner('nav.rbacPermissions'), to: '/owner/rbac/permissions' },
          ],
        },
        { label: tCommon('nav.profile'), to: '/owner/profile', icon: <User size={18} /> },
      ],
    },
  ]
}
