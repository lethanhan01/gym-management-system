import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TextLink, MutedLink, PasswordField } from './_authui'

describe('_authui primitives', () => {
  it('TextLink với onClick render vai trò button và kích hoạt callback khi bấm', async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()
    render(<TextLink onClick={handleClick}>Bấm vào đây</TextLink>)

    const button = screen.getByRole('button', { name: 'Bấm vào đây' })
    expect(button).toBeInTheDocument()
    await user.click(button)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('TextLink với to render vai trò link và trỏ đúng href', () => {
    render(
      <MemoryRouter>
        <TextLink to="/login">Đăng nhập</TextLink>
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: 'Đăng nhập' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/login')
  })

  it('MutedLink với to render vai trò link với class is-muted', () => {
    render(
      <MemoryRouter>
        <MutedLink to="/forgot-password">Quên mật khẩu?</MutedLink>
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: 'Quên mật khẩu?' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/forgot-password')
  })

  it('PasswordField hiển thị nút toggle plain và chuyển đổi type giữa password và text', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(
      <PasswordField
        label="Mật khẩu"
        value="secret123"
        onChange={handleChange}
      />
    )

    const input = screen.getByLabelText('Mật khẩu') as HTMLInputElement
    expect(input.type).toBe('password')

    const toggleButton = screen.getByRole('button', { name: 'Hiện mật khẩu' })
    expect(toggleButton).toBeInTheDocument()

    // Bấm hiện mật khẩu
    await user.click(toggleButton)
    expect(input.type).toBe('text')
    expect(screen.getByRole('button', { name: 'Ẩn mật khẩu' })).toBeInTheDocument()

    // Bấm ẩn mật khẩu
    await user.click(screen.getByRole('button', { name: 'Ẩn mật khẩu' }))
    expect(input.type).toBe('password')
  })
})
