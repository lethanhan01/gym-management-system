import { type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Award,
  Camera,
  Clock,
  Edit3,
  LoaderCircle,
  LogOut,
  Quote,
  Save,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar, Card } from '@/components/ui/data-display'
import { FormField, Input, Textarea } from '@/components/ui/forms'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'
import { localizeSpecialty } from '@/pages/member/feedback/feedback-i18n'
import type { StaffProfile } from '@/types/staff'

const SPECIALTY_SUGGESTIONS = [
  'HIIT & Fat Loss',
  'Giảm mỡ & Thể lực',
  'Tăng cơ & Cải thiện vóc dáng',
  'Yoga & Pilates',
  'Master Powerlifter & Strength',
  'Functional Training & Bodybuilding',
  'Personal Training & Fitness',
]

interface TrainerAvatarSectionProps {
  avatarSrc: string | null
  liveFullName: string
  avatarUploading: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  handleAvatarFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  setAvatarRemoveOpen: (open: boolean) => void
}

function TrainerAvatarSection({
  avatarSrc,
  liveFullName,
  avatarUploading,
  fileInputRef,
  handleAvatarFileChange,
  setAvatarRemoveOpen,
}: Readonly<TrainerAvatarSectionProps>) {
  const { t } = useTranslation('trainer')
  return (
    <div className="mb-6 flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-surface-sunken border border-line-subtle">
      <div className="relative group">
        <Avatar
          src={avatarSrc}
          name={liveFullName}
          size="xl"
          shape="circle"
          tone="accent"
          className="ring-2 ring-action-accent/30 shadow-lg"
        />
        {avatarUploading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-surface-overlay backdrop-blur-xs">
            <LoaderCircle size={22} className="animate-spin text-action-accent" />
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left space-y-2">
        <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
          <Input
            id="trainer-avatar-upload"
            aria-label={t('profile.avatar.change')}
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarFileChange}
            disabled={avatarUploading}
          />
          <Button
            variant="outline-white"
            size="xs"
            leftIcon={<Camera size={14} />}
            onClick={() => fileInputRef.current?.click()}
            disabled={avatarUploading}
          >
            {avatarUploading ? t('profile.avatar.uploading') : t('profile.avatar.change')}
          </Button>

          {avatarSrc && (
            <Button
              variant="danger"
              size="xs"
              leftIcon={<Trash2 size={13} />}
              onClick={() => setAvatarRemoveOpen(true)}
              disabled={avatarUploading}
            >
              {t('profile.avatar.remove')}
            </Button>
          )}
        </div>
        <p className="text-[11px] text-fg-muted leading-relaxed">
          {t('profile.avatar.hint')}
        </p>
      </div>
    </div>
  )
}

interface TrainerProfileFieldsProps {
  isEditing: boolean
  profile: StaffProfile | null
  userEmail?: string
  liveFullName: string
  editFullName: string
  setEditFullName: (v: string) => void
  editPhone: string
  setEditPhone: (v: string) => void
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

function TrainerProfileFields({
  isEditing,
  profile,
  userEmail,
  liveFullName,
  editFullName,
  setEditFullName,
  editPhone,
  setEditPhone,
  editSpecialty,
  setEditSpecialty,
  liveSpecialty,
  editExperienceYears,
  setEditExperienceYears,
  liveExperience,
  editBio,
  setEditBio,
  liveBio,
}: Readonly<TrainerProfileFieldsProps>) {
  const { t } = useTranslation('trainer')
  return (
    <>
      {/* Basic info */}
      <div className="space-y-3">
        {isEditing ? (
          <div className="border-b border-line-subtle py-3">
            <FormField label={t('profile.personalInfo.fullName')} htmlFor="trainer-full-name" fullWidth required>
              <Input
                id="trainer-full-name"
                type="text"
                value={editFullName}
                onChange={(e) => setEditFullName(e.target.value)}
                placeholder={t('profile.personalInfo.fullName')}
                required
              />
            </FormField>
          </div>
        ) : (
          <ProfileInfoRow
            label={t('profile.personalInfo.fullName')}
            value={liveFullName}
          />
        )}

        {isEditing ? (
          <div className="border-b border-line-subtle py-3">
            <FormField label={t('profile.personalInfo.phone')} htmlFor="trainer-phone" fullWidth>
              <Input
                id="trainer-phone"
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="0901234567"
              />
            </FormField>
          </div>
        ) : (
          <ProfileInfoRow
            label={t('profile.personalInfo.phone')}
            value={profile?.phone ?? t('profile.personalInfo.noPhone')}
          />
        )}

        <ProfileInfoRow
          label={t('profile.personalInfo.email')}
          value={profile?.email ?? userEmail ?? '--'}
        />

        <ProfileInfoRow
          label={t('profile.personalInfo.staffCode')}
          value={
            <span className="font-mono text-sm px-2 py-0.5 rounded-sm bg-surface-elevated border border-line-subtle text-fg-primary">
              {profile?.staffCode ?? '--'}
            </span>
          }
        />
      </div>

      {/* Professional info */}
      <div className="mt-6 pt-5 border-t border-line-subtle space-y-4">
        <div className="flex items-center gap-2 text-fg-primary font-semibold text-sm">
          <Award size={16} className="text-action-accent" />
          <span>{t('profile.professionalInfo.title')}</span>
        </div>

        {isEditing ? (
          <div className="border-b border-line-subtle pb-3">
            <FormField label={t('profile.professionalInfo.specialty')} htmlFor="trainer-specialty" fullWidth>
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
            <div className="space-y-1.5">
              <span className="text-[11px] text-fg-muted">
                {t('profile.professionalInfo.specialtySuggestions')}
              </span>
              <div className="flex flex-wrap gap-1.5">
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
              </div>
            </div>
          </div>
        ) : (
          <ProfileInfoRow
            label={t('profile.professionalInfo.specialty')}
            value={
              liveSpecialty ? (
                <span className="text-action-accent font-medium">
                  {localizeSpecialty(liveSpecialty)}
                </span>
              ) : (
                t('profile.professionalInfo.noSpecialty')
              )
            }
          />
        )}

        {isEditing ? (
          <div className="border-b border-line-subtle pb-3">
            <FormField label={`${t('profile.professionalInfo.experienceYears')} (0 - 50)`} htmlFor="trainer-experience-years" fullWidth>
              <div className="relative max-w-xs">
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
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-fg-muted pointer-events-none">
                  {t('profile.professionalInfo.years')}
                </span>
              </div>
            </FormField>
          </div>
        ) : (
          <ProfileInfoRow
            label={t('profile.professionalInfo.experienceYears')}
            value={
              liveExperience !== '' && Number(liveExperience) > 0 ? (
                <span className="flex items-center gap-1.5">
                  <Clock size={14} className="text-fg-muted" />
                  <span>
                    {liveExperience} {t('profile.professionalInfo.years')}
                  </span>
                </span>
              ) : (
                '--'
              )
            }
          />
        )}

        {isEditing ? (
          <div className="pt-2">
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
          </div>
        ) : (
          <div className="pt-2 space-y-1.5">
            <span className="text-xs text-fg-secondary block">
              {t('profile.professionalInfo.bio')}
            </span>
            {liveBio ? (
              <div className="p-3.5 rounded-xl bg-surface-sunken border border-line-subtle text-xs sm:text-sm text-fg-secondary leading-relaxed italic relative">
                <Quote size={14} className="inline mr-1.5 text-fg-muted -mt-1" />
                {liveBio}
              </div>
            ) : (
              <p className="text-xs text-fg-muted italic">
                {t('profile.professionalInfo.noBio')}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export interface TrainerMainCardProps {
  profile: StaffProfile | null
  userEmail?: string
  isEditing: boolean
  profileSaving: boolean
  startEdit: () => void
  cancelEdit: () => void
  handleSaveProfile: () => void
  avatarSrc: string | null
  liveFullName: string
  avatarUploading: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  handleAvatarFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  setAvatarRemoveOpen: (open: boolean) => void
  editFullName: string
  setEditFullName: (v: string) => void
  editPhone: string
  setEditPhone: (v: string) => void
  editSpecialty: string
  setEditSpecialty: (v: string) => void
  liveSpecialty: string
  editExperienceYears: number | ''
  setEditExperienceYears: (v: number | '') => void
  liveExperience: number | ''
  editBio: string
  setEditBio: (v: string) => void
  liveBio: string
  logout: () => void
}

export function TrainerMainCard({
  profile,
  userEmail,
  isEditing,
  profileSaving,
  startEdit,
  cancelEdit,
  handleSaveProfile,
  avatarSrc,
  liveFullName,
  avatarUploading,
  fileInputRef,
  handleAvatarFileChange,
  setAvatarRemoveOpen,
  editFullName,
  setEditFullName,
  editPhone,
  setEditPhone,
  editSpecialty,
  setEditSpecialty,
  liveSpecialty,
  editExperienceYears,
  setEditExperienceYears,
  liveExperience,
  editBio,
  setEditBio,
  liveBio,
  logout,
}: Readonly<TrainerMainCardProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Card as="article" className="p-6 rogym-card flex flex-col justify-between">
      {/* Card Header & Edit toggle */}
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-line-subtle pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-action-primary/10 text-action-accent">
            <UserRound size={22} />
          </div>
          <div>
            <h2 className="font-bold text-fg-primary text-base tracking-wide">
              {t('profile.personalInfo.title')}
            </h2>
            <p className="text-xs text-fg-muted">
              {profile?.staffCode ? `#${profile.staffCode}` : '--'}
            </p>
          </div>
        </div>

        {!isEditing ? (
          <Button
            variant="outline-white"
            size="sm"
            leftIcon={<Edit3 size={15} />}
            onClick={startEdit}
          >
            {t('profile.actions.edit')}
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="outline-white"
              size="sm"
              onClick={cancelEdit}
              disabled={profileSaving}
              leftIcon={<X size={15} />}
            >
              {t('profile.actions.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveProfile}
              disabled={profileSaving}
              leftIcon={
                profileSaving ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )
              }
            >
              {t('profile.actions.save')}
            </Button>
          </div>
        )}
      </div>

      <TrainerAvatarSection
        avatarSrc={avatarSrc}
        liveFullName={liveFullName}
        avatarUploading={avatarUploading}
        fileInputRef={fileInputRef}
        handleAvatarFileChange={handleAvatarFileChange}
        setAvatarRemoveOpen={setAvatarRemoveOpen}
      />

      <TrainerProfileFields
        isEditing={isEditing}
        profile={profile}
        userEmail={userEmail}
        liveFullName={liveFullName}
        editFullName={editFullName}
        setEditFullName={setEditFullName}
        editPhone={editPhone}
        setEditPhone={setEditPhone}
        editSpecialty={editSpecialty}
        setEditSpecialty={setEditSpecialty}
        liveSpecialty={liveSpecialty}
        editExperienceYears={editExperienceYears}
        setEditExperienceYears={setEditExperienceYears}
        liveExperience={liveExperience}
        editBio={editBio}
        setEditBio={setEditBio}
        liveBio={liveBio}
      />

      {/* Action Buttons (Bottom) */}
      <div className="mt-8 pt-5 border-t border-line-subtle flex gap-3">
        {isEditing ? (
          <>
            <Button
              variant="outline-white"
              className="flex-1"
              onClick={cancelEdit}
              disabled={profileSaving}
            >
              {t('profile.actions.cancel')}
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleSaveProfile}
              disabled={profileSaving}
            >
              {profileSaving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}{' '}
              {t('profile.actions.save')}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="flex-1" onClick={startEdit}>
              <Edit3 size={15} /> {t('profile.actions.edit')}
            </Button>
            <Button variant="danger" className="flex-1" onClick={logout}>
              <LogOut size={16} /> {t('profile.actions.logout')}
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
