import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DatePickerInput } from './DatePickerInput'

function ControlledDatePicker({
  initialValue = '',
  min,
  max,
  disabled,
  error,
  ariaLabel = 'Ngày',
}: Readonly<{
  initialValue?: string
  min?: string
  max?: string
  disabled?: boolean
  error?: boolean | string
  ariaLabel?: string
}>) {
  const [val, setVal] = useState(initialValue)
  return (
    <DatePickerInput
      value={val}
      onChange={setVal}
      min={min}
      max={max}
      disabled={disabled}
      error={error}
      aria-label={ariaLabel}
    />
  )
}

describe('DatePickerInput', () => {
  it('renders input with placeholder and value', () => {
    render(
      <DatePickerInput
        value="2026-10-20"
        onChange={vi.fn()}
        placeholder="Chọn ngày"
        aria-label="Ngày sinh"
      />
    )

    const input = screen.getByLabelText('Ngày sinh') as HTMLInputElement
    expect(input).toBeInTheDocument()
    expect(input.value).toBe('20/10/2026')
  })

  it('updates input text when typing a valid date', () => {
    const handleChange = vi.fn()
    render(
      <DatePickerInput
        value=""
        onChange={handleChange}
        aria-label="Ngày đặt lịch"
      />
    )

    const input = screen.getByLabelText('Ngày đặt lịch')
    fireEvent.change(input, { target: { value: '25/12/2026' } })

    expect(handleChange).toHaveBeenCalledWith('2026-12-25')
  })

  it('calls onChange with empty string when cleared', () => {
    const handleChange = vi.fn()
    render(
      <DatePickerInput
        value="2026-10-20"
        onChange={handleChange}
        aria-label="Ngày"
      />
    )

    const input = screen.getByLabelText('Ngày')
    fireEvent.change(input, { target: { value: '' } })

    expect(handleChange).toHaveBeenCalledWith('')
  })

  it('normalizes input on blur when valid date was entered in controlled wrapper', () => {
    render(<ControlledDatePicker initialValue="" ariaLabel="Ngày" />)

    const input = screen.getByLabelText('Ngày') as HTMLInputElement
    fireEvent.change(input, { target: { value: '2026-05-15' } })
    fireEvent.blur(input)

    expect(input.value).toBe('15/05/2026')
  })

  it('ignores input outside min date bound', () => {
    const handleChange = vi.fn()
    render(
      <DatePickerInput
        value=""
        min="2026-01-01"
        onChange={handleChange}
        aria-label="Ngày"
      />
    )

    const input = screen.getByLabelText('Ngày')
    fireEvent.change(input, { target: { value: '15/12/2025' } })

    expect(handleChange).not.toHaveBeenCalled()
  })

  it('ignores input outside max date bound', () => {
    const handleChange = vi.fn()
    render(
      <DatePickerInput
        value=""
        max="2026-12-31"
        onChange={handleChange}
        aria-label="Ngày"
      />
    )

    const input = screen.getByLabelText('Ngày')
    fireEvent.change(input, { target: { value: '01/01/2027' } })

    expect(handleChange).not.toHaveBeenCalled()
  })

  it('supports disabled state', () => {
    render(
      <DatePickerInput
        value="2026-10-20"
        disabled
        onChange={vi.fn()}
        aria-label="Ngày"
      />
    )

    const input = screen.getByLabelText('Ngày')
    expect(input).toBeDisabled()

    const openButton = screen.getByRole('button', { name: /Mở lịch/i })
    expect(openButton).toBeDisabled()
  })

  it('applies error styling and aria-invalid', () => {
    render(
      <DatePickerInput
        value=""
        error="Ngày không hợp lệ"
        onChange={vi.fn()}
        aria-label="Ngày"
      />
    )

    const input = screen.getByLabelText('Ngày')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.closest('div')).toHaveClass('border-status-danger-border')
  })

  it('switches to 12-month grid (no dropdown) and selects a month back to day view', () => {
    render(
      <DatePickerInput
        value="2026-10-20"
        onChange={vi.fn()}
        aria-label="Ngày"
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Mở lịch/i }))
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()

    const monthBtn = screen.getByRole('button', { name: 'Chọn tháng' })
    expect(monthBtn).toHaveTextContent('Tháng Mười')
    fireEvent.click(monthBtn)

    // 12 month buttons rendered in grid
    const listItems = screen.getAllByRole('listitem')
    expect(listItems).toHaveLength(12)

    fireEvent.click(listItems[2].querySelector('button') as HTMLButtonElement)
    expect(screen.getByRole('button', { name: 'Chọn tháng' })).toHaveTextContent('Tháng Ba')
  })

  it('navigates 12-year grid with up/down buttons and returns directly to day view on select', () => {
    render(
      <DatePickerInput
        value="2026-10-20"
        onChange={vi.fn()}
        aria-label="Ngày"
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Mở lịch/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Chọn năm' }))

    expect(screen.getByRole('button', { name: '2016 – 2027' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(12)

    // Up button moves to 12 older years
    fireEvent.click(screen.getByRole('button', { name: '12 năm trước' }))
    expect(screen.getByRole('button', { name: '2004 – 2015' })).toBeInTheDocument()

    // Down button returns to 2016 - 2027
    fireEvent.click(screen.getByRole('button', { name: '12 năm sau' }))
    expect(screen.getByRole('button', { name: '2016 – 2027' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '2024' }))
    expect(screen.getByRole('button', { name: 'Chọn năm' })).toHaveTextContent('2024')
    expect(screen.getByRole('button', { name: 'Chọn tháng' })).toHaveTextContent('Tháng Mười')
  })

  it('disables out-of-range months/years, range buttons, and clamps month at boundary year', () => {
    render(
      <DatePickerInput
        value="2025-12-10"
        min="2020-05-01"
        max="2026-06-15"
        onChange={vi.fn()}
        aria-label="Ngày"
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Mở lịch/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Chọn năm' }))

    // Both range arrows disabled because 2020..2026 fits inside 2016..2027
    expect(screen.getByRole('button', { name: '12 năm trước' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '12 năm sau' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '2019' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '2027' })).toBeDisabled()

    // Selecting 2026 from Dec 2025 must clamp to June 2026 (max = 2026-06-15)
    fireEvent.click(screen.getByRole('button', { name: '2026' }))
    expect(screen.getByRole('button', { name: 'Chọn năm' })).toHaveTextContent('2026')
    expect(screen.getByRole('button', { name: 'Chọn tháng' })).toHaveTextContent('Tháng Sáu')

    // Months after June in 2026 must be disabled
    fireEvent.click(screen.getByRole('button', { name: 'Chọn tháng' }))
    const monthButtons = screen.getAllByRole('listitem').map((li) => li.querySelector('button') as HTMLButtonElement)
    expect(monthButtons[5]).not.toBeDisabled()
    expect(monthButtons[6]).toBeDisabled()
  })

  it('handles Today and Clear footer actions respecting min/max and required', () => {
    const handleChange = vi.fn()
    const { rerender } = render(
      <DatePickerInput
        value="2026-10-20"
        onChange={handleChange}
        aria-label="Ngày"
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Mở lịch/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Xóa' }))
    expect(handleChange).toHaveBeenCalledWith('')

    // Required hides Clear; max in the past disables Today
    rerender(
      <DatePickerInput
        value="2010-05-10"
        max="2010-12-31"
        required
        onChange={handleChange}
        aria-label="Ngày"
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /Mở lịch/i }))
    expect(screen.queryByRole('button', { name: 'Xóa' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hôm nay' })).toBeDisabled()
  })

  it('returns to day view on Escape from month/year view without closing popover', () => {
    render(
      <DatePickerInput
        value="2026-10-20"
        onChange={vi.fn()}
        aria-label="Ngày"
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Mở lịch/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Chọn năm' }))
    expect(screen.getByRole('button', { name: '2016 – 2027' })).toBeInTheDocument()

    fireEvent.keyDown(screen.getByRole('button', { name: '2016 – 2027' }), { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Chọn tháng' })).toBeInTheDocument()
  })

  it('syncs displayed calendar month when typing a valid date while popover is open', () => {
    render(<ControlledDatePicker initialValue="2026-10-20" ariaLabel="Ngày" />)

    const input = screen.getByLabelText('Ngày')
    fireEvent.focus(input)
    expect(screen.getByRole('button', { name: 'Chọn năm' })).toHaveTextContent('2026')

    fireEvent.change(input, { target: { value: '15/05/2024' } })
    expect(screen.getByRole('button', { name: 'Chọn năm' })).toHaveTextContent('2024')
    expect(screen.getByRole('button', { name: 'Chọn tháng' })).toHaveTextContent('Tháng Năm')
  })
})
