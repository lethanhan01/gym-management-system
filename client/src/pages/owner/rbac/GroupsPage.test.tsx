import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import i18n from '@/lib/i18n'
import GroupsPage from './GroupsPage'
import { rbacService } from '@/services/rbac.service'
import type { Group, GroupDetail, Permission } from '@/types/rbac'

vi.mock('@/services/rbac.service', () => ({
  rbacService: {
    listGroups: vi.fn(),
    listPermissions: vi.fn(),
    getGroup: vi.fn(),
    updateGroup: vi.fn(),
    deleteGroup: vi.fn(),
    assignPermissions: vi.fn(),
    revokePermission: vi.fn(),
  },
}))

// i18n keys are strictly typed app-wide; tests build namespaced keys dynamically, so use a loose signature.
const translate = i18n.t.bind(i18n) as unknown as (key: string, opts?: Record<string, unknown>) => string
const tOwner = (key: string, opts?: Record<string, unknown>) => translate(`owner:${key}`, opts)
const tCommon = (key: string) => translate(`common:${key}`)

const permRead: Permission = {
  permissionId: 'p-read',
  code: 'members.read',
  name: 'Read members',
  description: null,
}
const permWrite: Permission = {
  permissionId: 'p-write',
  code: 'members.write',
  name: 'Write members',
  description: null,
}

function makeGroup(overrides: Partial<Group>): Group {
  return {
    groupId: 'g-x',
    name: 'x',
    description: 'Group description',
    memberCount: 0,
    permissionCount: 0,
    permissions: [],
    createdAt: '2026-01-01T00:00:00Z',
    deletedAt: null,
    ...overrides,
  }
}

const ownerGroup = makeGroup({ groupId: 'g-owner', name: 'owner', memberCount: 1 })
const staffGroup = makeGroup({ groupId: 'g-staff', name: 'staff', memberCount: 4 })
const customGroup = makeGroup({
  groupId: 'g-custom',
  name: 'front-desk',
  description: 'Front desk helpers',
  memberCount: 3,
  permissionCount: 1,
  permissions: [permRead],
})

function getCard(groupName: string): HTMLElement {
  const heading = screen.getByRole('heading', { level: 3, name: groupName })
  const card = heading.closest('article')
  if (!(card instanceof HTMLElement)) throw new Error(`Card for ${groupName} not found`)
  return card
}

async function renderPage() {
  render(<GroupsPage />)
  await screen.findByRole('heading', { level: 3, name: 'front-desk' })
}

describe('Owner GroupsPage (RBAC)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(rbacService.listGroups).mockResolvedValue({
      data: [ownerGroup, staffGroup, customGroup],
      total: 3,
    })
    vi.mocked(rbacService.listPermissions).mockResolvedValue({
      data: [permRead, permWrite],
      total: 2,
    })
  })

  it('renders group cards with member counts and assigned permissions', async () => {
    await renderPage()

    const card = getCard('front-desk')
    expect(within(card).getByText(tOwner('rbac.groups.memberCount', { count: 3 }))).toBeInTheDocument()
    expect(within(card).getByText('members.read')).toBeInTheDocument()
    expect(rbacService.listGroups).toHaveBeenCalledWith({ page: 1, pageSize: 20, search: undefined })
  })

  it('shows the owner note instead of the assign button for the owner group, and hides edit/delete for system groups', async () => {
    await renderPage()

    const owner = getCard('owner')
    expect(within(owner).getByText(tOwner('rbac.groups.ownerNote'))).toBeInTheDocument()
    expect(within(owner).queryByRole('button', { name: tOwner('rbac.groups.assignBtn') })).toBeNull()

    const staff = getCard('staff')
    expect(within(staff).getByRole('button', { name: tOwner('rbac.groups.assignBtn') })).toBeInTheDocument()
    expect(within(staff).queryByRole('button', { name: tCommon('button.edit') })).toBeNull()
    expect(within(staff).queryByRole('button', { name: tCommon('button.delete') })).toBeNull()

    const custom = getCard('front-desk')
    expect(within(custom).getByRole('button', { name: tCommon('button.edit') })).toBeInTheDocument()
    expect(within(custom).getByRole('button', { name: tCommon('button.delete') })).toBeInTheDocument()
  })

  it('submits the edit modal and calls updateGroup with the new description', async () => {
    const updated = { ...customGroup, description: 'Updated front desk description' }
    vi.mocked(rbacService.updateGroup).mockResolvedValue(updated as GroupDetail)
    await renderPage()

    fireEvent.click(within(getCard('front-desk')).getByRole('button', { name: tCommon('button.edit') }))

    const textarea = await screen.findByLabelText(tOwner('rbac.groups.editModal.description'))
    fireEvent.change(textarea, { target: { value: 'Updated front desk description' } })
    fireEvent.click(screen.getByRole('button', { name: tOwner('rbac.groups.editModal.saveChanges') }))

    await waitFor(() => {
      expect(rbacService.updateGroup).toHaveBeenCalledWith('g-custom', {
        description: 'Updated front desk description',
      })
    })
    await waitFor(() => {
      expect(screen.queryByLabelText(tOwner('rbac.groups.editModal.description'))).toBeNull()
    })
    expect(screen.getByText('Updated front desk description')).toBeInTheDocument()
  })

  it('validates a too-short description without calling the API', async () => {
    await renderPage()

    fireEvent.click(within(getCard('front-desk')).getByRole('button', { name: tCommon('button.edit') }))
    const textarea = await screen.findByLabelText(tOwner('rbac.groups.editModal.description'))
    fireEvent.change(textarea, { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: tOwner('rbac.groups.editModal.saveChanges') }))

    expect(await screen.findByText(tOwner('rbac.groups.editModal.descTooShort'))).toBeInTheDocument()
    expect(rbacService.updateGroup).not.toHaveBeenCalled()
  })

  it('toggles permission chips and saves via assignPermissions / revokePermission', async () => {
    vi.mocked(rbacService.getGroup).mockResolvedValue({ ...customGroup, permissions: [permRead] })
    vi.mocked(rbacService.assignPermissions).mockResolvedValue({ added: ['p-write'], skipped: [] })
    vi.mocked(rbacService.revokePermission).mockResolvedValue(undefined)
    await renderPage()

    fireEvent.click(within(getCard('front-desk')).getByRole('button', { name: tOwner('rbac.groups.assignBtn') }))

    const readChip = await screen.findByRole('button', { name: /members\.read/ })
    const writeChip = screen.getByRole('button', { name: /members\.write/ })
    expect(readChip).toHaveAttribute('aria-pressed', 'true')
    expect(writeChip).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(readChip)
    fireEvent.click(writeChip)
    expect(readChip).toHaveAttribute('aria-pressed', 'false')
    expect(writeChip).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: tOwner('rbac.groups.permsModal.saveBtn') }))

    await waitFor(() => {
      expect(rbacService.assignPermissions).toHaveBeenCalledWith('g-custom', ['p-write'])
    })
    expect(rbacService.revokePermission).toHaveBeenCalledWith('g-custom', 'p-read')
    await waitFor(() => {
      expect(rbacService.listGroups).toHaveBeenCalledTimes(2)
    })
  })

  it('deletes a custom group and removes its card', async () => {
    vi.mocked(rbacService.deleteGroup).mockResolvedValue(undefined)
    await renderPage()

    fireEvent.click(within(getCard('front-desk')).getByRole('button', { name: tCommon('button.delete') }))

    await waitFor(() => {
      expect(rbacService.deleteGroup).toHaveBeenCalledWith('g-custom')
    })
    await waitFor(() => {
      expect(screen.queryByRole('heading', { level: 3, name: 'front-desk' })).toBeNull()
    })
  })
})
