import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import OwnerProfilePage from './ProfilePage'
import { ownerService } from '@/services/owner.service'
import type { OwnerProfile } from '@/types/owner'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/stores/authStore'

vi.mock('@/services/owner.service', () => ({
  ownerService: {
    getMe: vi.fn(),
  },
}))

vi.mock('@/services/auth.service', () => ({
  authService: {
    changePassword: vi.fn(),
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const mockProfile: OwnerProfile = {
  userId: '1',
  email: 'owner@gym.com',
  fullName: 'Gym Owner Alex',
  phone: '0909999888',
  status: 'active',
  roles: ['owner'],
}

describe('OwnerProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().setAuth(
      {
        userId: '1',
        email: 'owner@gym.com',
        fullName: 'Gym Owner Alex',
        roles: ['owner'],
      },
      'fake-owner-token'
    )
    vi.mocked(ownerService.getMe).mockResolvedValue(mockProfile)
  })

  it('renders owner profile information correctly', async () => {
    render(
      <MemoryRouter>
        <OwnerProfilePage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Gym Owner Alex')).toBeInTheDocument()
    })

    expect(screen.getByText('owner@gym.com')).toBeInTheDocument()
    expect(screen.getByText('0909999888')).toBeInTheDocument()
  })

  it('allows entering edit mode, editing name/phone and cancelling', async () => {
    render(
      <MemoryRouter>
        <OwnerProfilePage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Gym Owner Alex')).toBeInTheDocument()
    })

    const editButtons = screen.getAllByRole('button')
    const editBtn = editButtons.find((btn: HTMLElement) => btn.textContent?.includes('Chỉnh sửa') || btn.textContent?.includes('Edit'))
    expect(editBtn).toBeDefined()
    fireEvent.click(editBtn!)

    // Now input fields should be available
    const nameInput = screen.getByDisplayValue('Gym Owner Alex')
    fireEvent.change(nameInput, { target: { value: 'New Owner Name' } })
    expect(nameInput).toHaveValue('New Owner Name')

    // Click cancel button
    const cancelBtn = screen.getAllByRole('button').find((btn: HTMLElement) => btn.textContent?.includes('Hủy') || btn.textContent?.includes('Cancel'))
    expect(cancelBtn).toBeDefined()
    fireEvent.click(cancelBtn!)

    // Values should revert
    await waitFor(() => {
      expect(screen.getByText('Gym Owner Alex')).toBeInTheDocument()
    })
  })

  it('handles change password submission successfully', async () => {
    vi.mocked(authService.changePassword).mockResolvedValue(undefined)

    // Password fields
    const { container } = render(
      <MemoryRouter>
        <OwnerProfilePage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Gym Owner Alex')).toBeInTheDocument()
    })

    const passwordInputs = container.querySelectorAll('input[type="password"]')
    expect(passwordInputs.length).toBeGreaterThanOrEqual(3)

    fireEvent.change(passwordInputs[0], { target: { value: 'currentPass123' } })
    fireEvent.change(passwordInputs[1], { target: { value: 'newPass1234' } })
    fireEvent.change(passwordInputs[2], { target: { value: 'newPass1234' } })

    const changePwBtn = screen.getAllByRole('button').find((btn: HTMLElement) => btn.textContent?.includes('Đổi mật khẩu') || btn.textContent?.includes('Change Password'))
    expect(changePwBtn).toBeDefined()
    fireEvent.click(changePwBtn!)

    await waitFor(() => {
      expect(authService.changePassword).toHaveBeenCalledWith('currentPass123', 'newPass1234')
    })
  })

  it('logs out and redirects to login when logout button is clicked', async () => {
    render(
      <MemoryRouter>
        <OwnerProfilePage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Gym Owner Alex')).toBeInTheDocument()
    })

    const logoutBtn = screen.getAllByRole('button').find((btn: HTMLElement) => btn.textContent?.includes('Đăng xuất') || btn.textContent?.includes('Logout'))
    expect(logoutBtn).toBeDefined()
    fireEvent.click(logoutBtn!)

    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true })
    expect(useAuthStore.getState().user).toBeNull()
  })
})
