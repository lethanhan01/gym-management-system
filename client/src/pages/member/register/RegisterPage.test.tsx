import { render, screen, fireEvent, waitFor } from '@testing-library/react'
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
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    const nameInput = screen.getByPlaceholderText(/Nguyễn Văn A/i)
    const emailInput = screen.getByPlaceholderText(/ten@email.com/i)
    const submitBtn = screen.getByRole('button', { name: /Tạo tài khoản/i })

    fireEvent.change(nameInput, { target: { value: 'Test User' } })
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(authService.register).not.toHaveBeenCalled()
    })
  })

  it('TC-REG-04: allows clicking login button to navigate to /login', () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    const loginBtn = screen.getByRole('button', { name: /Đăng nhập/i })
    fireEvent.click(loginBtn)

    expect(mockNavigate).toHaveBeenCalledWith('/login')
  })

  it('TC-REG-05: accepts date of birth input and triggers registration successfully', async () => {
    vi.mocked(authService.register).mockResolvedValueOnce({
      success: true,
      message: 'OK',
    } as unknown as Awaited<ReturnType<typeof authService.register>>)

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    const nameInput = screen.getByPlaceholderText(/Nguyễn Văn A/i)
    const emailInput = screen.getByPlaceholderText(/ten@email.com/i)
    const phoneInput = screen.getByPlaceholderText(/0912 345 678/i)
    const dobInput = screen.getByLabelText(/Ngày sinh/i)
    const passInput = screen.getByLabelText(/^Mật khẩu$/i)
    const confirmInput = screen.getByLabelText(/^Xác nhận mật khẩu$/i)
    const submitBtn = screen.getByRole('button', { name: /Tạo tài khoản/i })

    fireEvent.change(nameInput, { target: { value: 'Nguyễn Văn A' } })
    fireEvent.change(emailInput, { target: { value: 'member@test.com' } })
    fireEvent.change(phoneInput, { target: { value: '0912345678' } })
    fireEvent.change(dobInput, { target: { value: '15/05/2000' } })
    fireEvent.blur(dobInput)
    fireEvent.change(passInput, { target: { value: 'StrongPass123' } })
    fireEvent.change(confirmInput, { target: { value: 'StrongPass123' } })

    fireEvent.click(submitBtn)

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
    vi.mocked(authService.register).mockResolvedValueOnce({
      success: true,
      message: 'OK',
    } as unknown as Awaited<ReturnType<typeof authService.register>>)

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    )

    const nameInput = screen.getByPlaceholderText(/Nguyễn Văn A/i)
    const emailInput = screen.getByPlaceholderText(/ten@email.com/i)
    const phoneInput = screen.getByPlaceholderText(/0912 345 678/i)
    const dobInput = screen.getByLabelText(/Ngày sinh/i)
    const passInput = screen.getByLabelText(/^Mật khẩu$/i)
    const confirmInput = screen.getByLabelText(/^Xác nhận mật khẩu$/i)
    const submitBtn = screen.getByRole('button', { name: /Tạo tài khoản/i })

    fireEvent.change(nameInput, { target: { value: 'Nguyễn Văn B' } })
    fireEvent.change(emailInput, { target: { value: 'memberb@test.com' } })
    fireEvent.change(phoneInput, { target: { value: '0987654321' } })
    fireEvent.change(dobInput, { target: { value: '1995-10-20' } })
    fireEvent.blur(dobInput)
    fireEvent.change(passInput, { target: { value: 'StrongPass123' } })
    fireEvent.change(confirmInput, { target: { value: 'StrongPass123' } })

    fireEvent.click(submitBtn)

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

    fireEvent.change(screen.getByPlaceholderText(/Nguyễn Văn A/i), {
      target: { value: 'Nguyễn Văn C' },
    })
    fireEvent.change(screen.getByPlaceholderText(/ten@email.com/i), {
      target: { value: 'referred@test.com' },
    })
    fireEvent.change(screen.getByPlaceholderText(/0912 345 678/i), {
      target: { value: '0911222333' },
    })
    const dobInput = screen.getByLabelText(/Ngày sinh/i)
    fireEvent.change(dobInput, { target: { value: '1998-03-10' } })
    fireEvent.blur(dobInput)
    fireEvent.change(screen.getByPlaceholderText(/MEM-2026-000001/i), {
      target: { value: 'mem-2026-000001' },
    })
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: 'StrongPass123' } })
    fireEvent.change(screen.getByLabelText(/^Xác nhận mật khẩu$/i), {
      target: { value: 'StrongPass123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản/i }))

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
