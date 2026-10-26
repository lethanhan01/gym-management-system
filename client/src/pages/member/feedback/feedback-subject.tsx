import { Building2, Dumbbell, Sparkles, User } from 'lucide-react'
import { HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import type { Feedback } from '@/services/feedback.service'

export function getSubjectInfo(fb: Feedback, t: (key: string, defaultVal?: string) => string) {
  if (fb.feedbackType === 'staff') {
    return {
      icon: <User size={18} className="text-action-accent" />,
      title: fb.subjectStaffName
        ? `${t('feedback.list.trainerPrefix', 'HLV: ')}${fb.subjectStaffName}`
        : t('feedback.list.typeLabel.staff'),
      subtitle: null,
    }
  }
  if (fb.feedbackType === 'equipment') {
    return {
      icon: <Dumbbell size={18} className="text-action-accent" />,
      title: fb.subjectEquipmentName || t('feedback.list.typeLabel.equipment'),
      subtitle: fb.subjectRoomName ? (
        <HStack align="center" gap={1} className="text-fg-muted text-xs">
          <Building2 size={12} className="shrink-0 text-fg-muted" />
          <Text as="span" size="xs" tone="muted">{fb.subjectRoomName}</Text>
        </HStack>
      ) : null,
    }
  }
  if (fb.feedbackType === 'service') {
    return {
      icon: <Sparkles size={18} className="text-status-warning-fg" />,
      title: t('feedback.list.typeLabel.service', 'Dịch vụ & Tiện ích'),
      subtitle: null,
    }
  }
  // Default: facility
  return {
    icon: <Building2 size={18} className="text-action-accent" />,
    title: fb.subjectRoomName || t('feedback.list.typeLabel.facility'),
    subtitle: fb.subjectEquipmentName ? (
      <HStack align="center" gap={1} className="text-fg-muted text-xs">
        <Dumbbell size={12} className="shrink-0 text-fg-muted" />
        <Text as="span" size="xs" tone="muted">{fb.subjectEquipmentName}</Text>
      </HStack>
    ) : null,
  }
}
