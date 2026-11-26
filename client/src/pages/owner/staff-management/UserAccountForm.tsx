import type { Dispatch, FormEvent, SetStateAction } from 'react'
import { Save } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { CreateStaffDto, StaffPosition } from '@/types/staff'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Form, FormField, Input, Select } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'

interface UserAccountFormProps {
  isNew: boolean
  form: CreateStaffDto
  setForm: Dispatch<SetStateAction<CreateStaffDto>>
  formErrors: Record<string, string>
  saving: boolean
  onSubmit: (e: FormEvent) => Promise<void>
}

export function UserAccountForm({
  isNew,
  form,
  setForm,
  formErrors,
  saving,
  onSubmit,
}: UserAccountFormProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  return (
    <Card variant="compact">
      <Form
        onSubmit={(e) => {
          void onSubmit(e)
        }}
        className="space-y-5"
      >
        <h2 className="text-base font-bold text-content-primary">
          {isNew
            ? t('staffManagement.detail.newInfoTitle')
            : t('staffManagement.detail.editInfoTitle')}
        </h2>

        <Grid gap={4} smCols={2}>
          <FormField
            htmlFor="staff-full-name"
            label={t('staffManagement.detail.form.name')}
            required
            error={formErrors.fullName}
          >
            <Input
              id="staff-full-name"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              placeholder={t('staffManagement.detail.form.namePlaceholder')}
              required
            />
          </FormField>

          <FormField
            htmlFor="staff-email"
            label={t('staffManagement.detail.form.email')}
            required
            error={formErrors.email}
          >
            <Input
              id="staff-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="nva@gym.local"
              required
              disabled={!isNew}
            />
          </FormField>

          <FormField htmlFor="staff-phone" label={t('staffManagement.detail.form.phone')}>
            <Input
              id="staff-phone"
              type="tel"
              value={form.phone ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="0901234567"
            />
          </FormField>

          <FormField
            htmlFor="staff-position"
            label={t('staffManagement.detail.form.position')}
            required
          >
            <Select
              id="staff-position"
              value={form.position}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, position: value as StaffPosition }))
              }
              required
              options={[
                { value: 'staff', label: t('staffManagement.detail.positions.staff') },
                { value: 'trainer', label: t('staffManagement.detail.positions.trainer') },
                { value: 'owner', label: t('staffManagement.detail.positions.owner') },
              ]}
            />
          </FormField>
        </Grid>

        <Flex direction="column" gap={3} className="pt-2 sm:flex-row sm:justify-end">
          {isNew ? (
            <ButtonLink
              variant="outline-white"
              to="/owner/staff"
              className="w-full sm:w-auto"
            >
              {tCommon('button.cancel')}
            </ButtonLink>
          ) : null}
          <Button
            type="submit"
            variant="primary"
            loading={saving}
            className="w-full sm:w-auto"
          >
            <Save size={16} />{' '}
            {isNew ? t('staffManagement.detail.createBtn') : tCommon('button.save')}
          </Button>
        </Flex>
      </Form>
    </Card>
  )
}
