import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select'
import { FormField } from './FormField'

describe('Select Primitive', () => {
  it('renders trigger with placeholder and selected value', () => {
    const handleChange = vi.fn()
    render(
      <Select
        value="basic"
        onValueChange={handleChange}
        ariaLabel="Chọn gói"
      >
        <option value="">-- Chọn gói tập --</option>
        <option value="basic">Gói Cơ Bản</option>
        <option value="premium">Gói VIP</option>
      </Select>
    )

    const trigger = screen.getByRole('combobox', { name: 'Chọn gói' })
    expect(trigger).toBeInTheDocument()
    expect(trigger).toHaveTextContent('Gói Cơ Bản')
  })

  it('auto-binds accessible attributes when inside FormField', () => {
    render(
      <FormField label="Gói dịch vụ" error="Vui lòng chọn gói" required>
        <Select value="" onValueChange={() => {}}>
          <option value="">Chọn gói</option>
          <option value="pkg-1">Gói 1</option>
        </Select>
      </FormField>
    )

    const label = screen.getByText('Gói dịch vụ').closest('label')
    const trigger = screen.getByRole('combobox')
    const errorAlert = screen.getByRole('alert')

    expect(label).toHaveAttribute('for', trigger.id)
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-describedby', errorAlert.id)
    expect(errorAlert).toHaveTextContent('Vui lòng chọn gói')
  })

  it('supports size variants and disabled state', () => {
    const { rerender } = render(
      <Select value="" onValueChange={() => {}} size="sm" ariaLabel="Nhỏ">
        <option value="1">1</option>
      </Select>
    )
    expect(screen.getByRole('combobox')).toHaveClass('min-h-[36px]')

    rerender(
      <Select value="" onValueChange={() => {}} disabled ariaLabel="Bị khóa">
        <option value="1">1</option>
      </Select>
    )
    expect(screen.getByRole('combobox')).toBeDisabled()
  })
})
