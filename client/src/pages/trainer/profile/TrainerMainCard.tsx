import { type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { Edit3, LoaderCircle, LogOut, Save, UserRound, X } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import type { StaffProfile } from '@/types/staff'
import { TrainerAvatarSection } from './TrainerAvatarSection'
import { TrainerBasicInfoFields } from './TrainerBasicInfoFields'
import { TrainerProfessionalFields } from './TrainerProfessionalFields'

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

      <div className="space-y-3">
        <TrainerBasicInfoFields
          isEditing={isEditing}
          profile={profile}
          userEmail={userEmail}
          liveFullName={liveFullName}
          editFullName={editFullName}
          setEditFullName={setEditFullName}
          editPhone={editPhone}
          setEditPhone={setEditPhone}
        />
      </div>
      <TrainerProfessionalFields
        isEditing={isEditing}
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
