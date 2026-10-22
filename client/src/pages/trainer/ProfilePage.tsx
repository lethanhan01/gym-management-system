import { Page, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { useTrainerProfileForm } from './profile/useTrainerProfileForm'
import { TrainerMainCard } from './profile/TrainerMainCard'
import { TrainerPreviewCard } from './profile/TrainerPreviewCard'
import { TrainerPasswordCard } from './profile/TrainerPasswordCard'
import { ProfileAppearanceCard } from '@/components/profile/ProfileAppearanceCard'

export default function TrainerProfilePage() {
  const form = useTrainerProfileForm()
  const { t, loading, profile, user } = form

  return (
    <Page>
      <PageHeader
        eyebrow={t('profile.eyebrow')}
        title={t('profile.title')}
        description={t('profile.description')}
      />

      {loading ? (
        <PageSkeleton rows={6} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* CỘT TRÁI (7 cols): Card Hồ sơ Huấn luyện viên */}
          <section className="xl:col-span-7 flex flex-col gap-6">
            <TrainerMainCard
              profile={profile}
              userEmail={user?.email}
              isEditing={form.isEditing}
              profileSaving={form.profileSaving}
              startEdit={form.startEdit}
              cancelEdit={form.cancelEdit}
              handleSaveProfile={form.handleSaveProfile}
              avatarSrc={form.avatarSrc}
              liveFullName={form.liveFullName}
              avatarUploading={form.avatarUploading}
              fileInputRef={form.fileInputRef}
              handleAvatarFileChange={form.handleAvatarFileChange}
              setAvatarRemoveOpen={form.setAvatarRemoveOpen}
              editFullName={form.editFullName}
              setEditFullName={form.setEditFullName}
              editPhone={form.editPhone}
              setEditPhone={form.setEditPhone}
              editSpecialty={form.editSpecialty}
              setEditSpecialty={form.setEditSpecialty}
              liveSpecialty={form.liveSpecialty}
              editExperienceYears={form.editExperienceYears}
              setEditExperienceYears={form.setEditExperienceYears}
              liveExperience={form.liveExperience}
              editBio={form.editBio}
              setEditBio={form.setEditBio}
              liveBio={form.liveBio}
              logout={form.logout}
            />
          </section>

          {/* CỘT PHẢI (5 cols): Card Xem trước hồ sơ (Member Preview) & Card Đổi mật khẩu */}
          <section className="xl:col-span-5 flex flex-col gap-6">
            <TrainerPreviewCard
              avatarSrc={form.avatarSrc}
              liveFullName={form.liveFullName}
              isEditing={form.isEditing}
              liveExperience={form.liveExperience}
              liveSpecialty={form.liveSpecialty}
              ratingAverage={form.ratingAverage}
              totalReviews={form.totalReviews}
              liveBio={form.liveBio}
            />

            <TrainerPasswordCard
              currentPassword={form.currentPassword}
              setCurrentPassword={form.setCurrentPassword}
              newPassword={form.newPassword}
              setNewPassword={form.setNewPassword}
              confirmPassword={form.confirmPassword}
              setConfirmPassword={form.setConfirmPassword}
              savingPassword={form.savingPassword}
              changePassword={form.changePassword}
            />

            <ProfileAppearanceCard />
          </section>
        </div>
      )}

      {/* Modal Xác nhận gỡ ảnh đại diện */}
      <ConfirmDialog
        open={form.avatarRemoveOpen}
        onClose={() => form.setAvatarRemoveOpen(false)}
        onConfirm={form.handleConfirmRemoveAvatar}
        variant="danger"
        title={t('profile.avatar.removeConfirmTitle')}
        description={t('profile.avatar.removeConfirmDesc')}
        loading={form.avatarRemoving}
      />
    </Page>
  )
}
