import { useTranslation } from 'react-i18next'
import { Award, Clock, Quote } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { FormField, Input, Textarea } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'
import { localizeSpecialty } from '@/pages/member/feedback/feedback-i18n'

const SPECIALTY_SUGGESTIONS = [
  'HIIT & Fat Loss',
  'Giảm mỡ & Thể lực',
  'Tăng cơ & Cải thiện vóc dáng',
  'Yoga & Pilates',
  'Master Powerlifter & Strength',
  'Functional Training & Bodybuilding',
  'Personal Training & Fitness',
]

interface TrainerProfessionalFieldsProps {
  isEditing: boolean
  editSpecialty: string
  setEditSpecialty: (v: string) => void
  liveSpecialty: string
  editExperienceYears: number | ''
  setEditExperienceYears: (v: number | '') => void
  liveExperience: number | ''
  editBio: string
  setEditBio: (v: string) => void
  liveBio: string
}

export function TrainerProfessionalFields({
  isEditing,
  editSpecialty,
  setEditSpecialty,
  liveSpecialty,
  editExperienceYears,
  setEditExperienceYears,
  liveExperience,
  editBio,
  setEditBio,
  liveBio,
}: Readonly<TrainerProfessionalFieldsProps>) {
  const { t } = useTranslation('trainer')
  return (
    <section className="mt-6 pt-5 border-t border-line-subtle space-y-4">
      <Flex align="center" gap={2} className="text-fg-primary font-semibold text-sm">
        <Award size={16} className="text-action-accent" />
        <Text>{t('profile.professionalInfo.title')}</Text>
      </Flex>

      {isEditing ? (
        <Box className="border-b border-line-subtle pb-3">
          <FormField
            label={t('profile.professionalInfo.specialty')}
            htmlFor="trainer-specialty"
            fullWidth
          >
            <Input
              id="trainer-specialty"
              type="text"
              className="mb-2"
              value={editSpecialty}
              onChange={(e) => setEditSpecialty(e.target.value)}
              placeholder={t('profile.professionalInfo.specialtyPlaceholder')}
              maxLength={100}
            />
          </FormField>
          <Box className="space-y-1.5">
            <p className="text-[11px] text-fg-muted">
              {t('profile.professionalInfo.specialtySuggestions')}
            </p>
            <Flex wrap="wrap" className="gap-1.5">
              {SPECIALTY_SUGGESTIONS.map((item) => (
                <Button
                  key={item}
                  variant="plain"
                  type="button"
                  onClick={() => setEditSpecialty(item)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    editSpecialty === item
                      ? 'bg-action-accent/20 border-action-accent text-action-accent font-semibold'
                      : 'bg-surface-elevated border-line-subtle text-fg-secondary hover:bg-surface-card hover:text-fg-primary'
                  }`}
                >
                  {localizeSpecialty(item)}
                </Button>
              ))}
            </Flex>
          </Box>
        </Box>
      ) : (
        <ProfileInfoRow
          label={t('profile.professionalInfo.specialty')}
          value={
            liveSpecialty ? (
              <Text className="text-action-accent font-medium">
                {localizeSpecialty(liveSpecialty)}
              </Text>
            ) : (
              t('profile.professionalInfo.noSpecialty')
            )
          }
        />
      )}

      {isEditing ? (
        <Box className="border-b border-line-subtle pb-3">
          <FormField
            label={`${t('profile.professionalInfo.experienceYears')} (0 - 50)`}
            htmlFor="trainer-experience-years"
            fullWidth
          >
            <Box className="relative max-w-xs">
              <Input
                id="trainer-experience-years"
                type="number"
                min={0}
                max={50}
                className="pr-12"
                value={editExperienceYears}
                onChange={(e) =>
                  setEditExperienceYears(
                    e.target.value === '' ? '' : Math.max(0, Number.parseInt(e.target.value, 10))
                  )
                }
                placeholder={t('profile.professionalInfo.experienceYearsPlaceholder')}
              />
              <Text className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-fg-muted pointer-events-none">
                {t('profile.professionalInfo.years')}
              </Text>
            </Box>
          </FormField>
        </Box>
      ) : (
        <ProfileInfoRow
          label={t('profile.professionalInfo.experienceYears')}
          value={
            liveExperience !== '' && Number(liveExperience) > 0 ? (
              <Flex align="center" className="gap-1.5">
                <Clock size={14} className="text-fg-muted" />
                <Text>
                  {liveExperience} {t('profile.professionalInfo.years')}
                </Text>
              </Flex>
            ) : (
              '--'
            )
          }
        />
      )}

      {isEditing ? (
        <Box className="pt-2">
          <FormField
            label={t('profile.professionalInfo.bio')}
            htmlFor="trainer-bio"
            hint={`${editBio.length} / 1000`}
            fullWidth
          >
            <Textarea
              id="trainer-bio"
              rows={4}
              className="resize-y py-2 text-sm leading-relaxed"
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              placeholder={t('profile.professionalInfo.bioPlaceholder')}
              maxLength={1000}
            />
          </FormField>
        </Box>
      ) : (
        <Box className="pt-2 space-y-1.5">
          <p className="text-xs text-fg-secondary">
            {t('profile.professionalInfo.bio')}
          </p>
          {liveBio ? (
            <blockquote className="p-3.5 rounded-xl bg-surface-sunken border border-line-subtle text-xs sm:text-sm text-fg-secondary leading-relaxed italic relative">
              <Quote size={14} className="inline mr-1.5 text-fg-muted -mt-1" />
              {liveBio}
            </blockquote>
          ) : (
            <p className="text-xs text-fg-muted italic">{t('profile.professionalInfo.noBio')}</p>
          )}
        </Box>
      )}
    </section>
  )
}
