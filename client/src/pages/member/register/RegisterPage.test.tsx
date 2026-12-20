import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import RegisterPage from './RegisterPage'
import { authService } from '@/services/auth.service'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('@/services/auth.service', () => ({
  authService: {
    register: vi.fn(),
  },
}))

describe('RegisterPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('TC-REG-01: renders registration form using primitive Form with accessible role and noValidate', () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    const form = screen.getByRole('form')
    expect(form).toBeInTheDocument()
    expect(form).toHaveAttribute('novalidate')
  })

  it('TC-REG-02: renders all essential form fields and interactive submit button', () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    expect(screen.getByPlaceholderText(/Nguyễn Văn A/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/ten@email.com/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/0912 345 678/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Tạo tài khoản/i })).toBeInTheDocument()
  })

  it('TC-REG-03: validates password mismatch on form submission', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText(/Nguyễn Văn A/i), 'Test User')
    await user.type(screen.getByPlaceholderText(/ten@email.com/i), 'test@example.com')
    await user.click(screen.getByRole('button', { name: /Tạo tài khoản/i }))

    await waitFor(() => {
      expect(authService.register).not.toHaveBeenCalled()
    })
  })

  it('TC-REG-04: allows clicking login button to navigate to /login', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    await user.click(screen.getByRole('button', { name: /Đăng nhập/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/login')
  })

  it('TC-REG-05: accepts date of birth input and triggers registration successfully', async () => {
    const user = userEvent.setup()
    vi.mocked(authService.register).mockResolvedValueOnce({
      success: true,
      message: 'OK',
    } as unknown as Awaited<ReturnType<typeof authService.register>>)

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText(/Nguyễn Văn A/i), 'Nguyễn Văn A')
    await user.type(screen.getByPlaceholderText(/ten@email.com/i), 'member@test.com')
    await user.type(screen.getByPlaceholderText(/0912 345 678/i), '0912345678')
    await user.type(screen.getByLabelText(/Ngày sinh/i), '15/05/2000')
    await user.keyboard('{Escape}')
    await user.type(screen.getByLabelText(/^Mật khẩu$/i), 'StrongPass123')
    await user.type(screen.getByLabelText(/^Xác nhận mật khẩu$/i), 'StrongPass123')
    await user.click(screen.getByRole('button', { name: /Tạo tài khoản/i }))

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith(
        'Nguyễn Văn A',
        '0912345678',
        'member@test.com',
        'StrongPass123',
        '2000-05-15',
        undefined
      )
    })
  })

  it('TC-REG-06: accepts ISO date format (YYYY-MM-DD) for date of birth and normalizes value', async () => {
    const user = userEvent.setup()
    vi.mocked(authService.register).mockResolvedValueOnce({
      success: true,
      message: 'OK',
    } as unknown as Awaited<ReturnType<typeof authService.register>>)

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText(/Nguyễn Văn A/i), 'Nguyễn Văn B')
    await user.type(screen.getByPlaceholderText(/ten@email.com/i), 'memberb@test.com')
    await user.type(screen.getByPlaceholderText(/0912 345 678/i), '0987654321')
    await user.type(screen.getByLabelText(/Ngày sinh/i), '1995-10-20')
    await user.keyboard('{Escape}')
    await user.type(screen.getByLabelText(/^Mật khẩu$/i), 'StrongPass123')
    await user.type(screen.getByLabelText(/^Xác nhận mật khẩu$/i), 'StrongPass123')
    await user.click(screen.getByRole('button', { name: /Tạo tài khoản/i }))

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith(
        'Nguyễn Văn B',
        '0987654321',
        'memberb@test.com',
        'StrongPass123',
        '1995-10-20',
        undefined
      )
    })
  })

  it('TC-REG-07: normalizes and submits optional referralCode when entered', async () => {
    const user = userEvent.setup()
    vi.mocked(authService.register).mockResolvedValueOnce({
      userId: '10',
      email: 'referred@test.com',
      message: 'OK',
    })

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText(/Nguyễn Văn A/i), 'Nguyễn Văn C')
    await user.type(screen.getByPlaceholderText(/ten@email.com/i), 'referred@test.com')
    await user.type(screen.getByPlaceholderText(/0912 345 678/i), '0911222333')
    await user.type(screen.getByLabelText(/Ngày sinh/i), '1998-03-10')
    await user.keyboard('{Escape}')
    await user.type(screen.getByPlaceholderText(/MEM-2026-000001/i), 'mem-2026-000001')
    await user.type(screen.getByLabelText(/^Mật khẩu$/i), 'StrongPass123')
    await user.type(screen.getByLabelText(/^Xác nhận mật khẩu$/i), 'StrongPass123')
    await user.click(screen.getByRole('button', { name: /Tạo tài khoản/i }))

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith(
        'Nguyễn Văn C',
        '0911222333',
        'referred@test.com',
        'StrongPass123',
        '1998-03-10',
        undefined,
        'MEM-2026-000001'
      )
    })
  })
})
