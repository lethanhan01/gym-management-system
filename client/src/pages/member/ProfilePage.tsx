import { Box, Grid, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { ProfileAppearanceCard } from '@/components/profile/ProfileAppearanceCard'
import { PersonalInfoCard } from './profile/PersonalInfoCard'
import { PasswordChangeCard } from './profile/PasswordChangeCard'
import { LineAccountCard } from './profile/LineAccountCard'
import { AccountManagementCard } from './profile/AccountManagementCard'
import { useMemberProfile } from './profile/useMemberProfile'
import { MemberPromotionsCard } from './components/MemberPromotionsCard'

export default function MemberProfilePage() {
  const {
    t,
    profile,
    loading,
    profileError,
    handleRetryProfile,
    isEditing,
    editFullName,
    setEditFullName,
    editDateOfBirth,
    setEditDateOfBirth,
    editPhone,
    setEditPhone,
    editAddress,
    setEditAddress,
    profileSaving,
    startEdit,
    cancelEdit,
    handleSaveProfile,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    saving,
    changePassword,
    lineLinked,
    lineLinking,
    lineError,
    handleLinkLine,
    handleUnlinkLine,
    logoutConfirmOpen,
    setLogoutConfirmOpen,
    handleLogout,
    rawEmail,
    isLineAccount,
    displayName,
    memberCodeText,
    memberAvatarSrc,
  } = useMemberProfile()

  if (loading) {
    return (
      <Page className="space-y-6">
        <PageHeader
          eyebrow={t('profile.eyebrow')}
          title={t('profile.pageTitle')}
          description={t('profile.description')}
        />
        <PageSkeleton rows={5} />
      </Page>
    )
  }

  if (profileError) {
    return (
      <Page className="space-y-6">
        <PageHeader
          eyebrow={t('profile.eyebrow')}
          title={t('profile.pageTitle')}
          description={t('profile.description')}
        />
        <PageErrorState
          message={profileError}
          onRetry={handleRetryProfile}
        />
      </Page>
    )
  }

  return (
    <Page className="space-y-6">
      <PageHeader
        eyebrow={t('profile.eyebrow')}
        title={t('profile.pageTitle')}
        description={t('profile.description')}
      />

      <Box as="main">
        <Grid cols={1} gap={6} className="xl:grid-cols-2">
          {/* Card 1: Thông tin cá nhân */}
          <PersonalInfoCard
            profile={profile}
            displayName={displayName}
            memberCodeText={memberCodeText}
            memberAvatarSrc={memberAvatarSrc}
            rawEmail={rawEmail}
            isLineAccount={isLineAccount}
            isEditing={isEditing}
            editFullName={editFullName}
            setEditFullName={setEditFullName}
            editDateOfBirth={editDateOfBirth}
            setEditDateOfBirth={setEditDateOfBirth}
            editPhone={editPhone}
            setEditPhone={setEditPhone}
            editAddress={editAddress}
            setEditAddress={setEditAddress}
            profileSaving={profileSaving}
            onStartEdit={startEdit}
            onCancelEdit={cancelEdit}
            onSaveProfile={handleSaveProfile}
          />

          {/* Card 2: Đổi mật khẩu */}
          <PasswordChangeCard
            currentPassword={currentPassword}
            setCurrentPassword={setCurrentPassword}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            saving={saving}
            onSubmit={changePassword}
          />

          {/* Card 3: LINE Account Link */}
          <LineAccountCard
            lineLinked={lineLinked}
            lineLinking={lineLinking}
            lineError={lineError}
            onLink={handleLinkLine}
            onUnlink={handleUnlinkLine}
          />

          {/* Card 4: Ưu đãi & Mã giới thiệu */}
          <MemberPromotionsCard id="promotions" />

          {/* Card 5: Giao diện & Hiển thị */}
          <ProfileAppearanceCard className="flex flex-col justify-between p-6" />

          {/* Card 5: Quản lý tài khoản & Đăng xuất */}
          <AccountManagementCard onLogoutClick={() => setLogoutConfirmOpen(true)} />
        </Grid>
      </Box>

      {/* Modal xác nhận đăng xuất */}
      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title={t('profile.confirmLogoutTitle')}
        description={t('profile.confirmLogoutDesc')}
        confirmLabel={t('profile.buttonLogout')}
        variant="danger"
      />
    </Page>
  )
}
