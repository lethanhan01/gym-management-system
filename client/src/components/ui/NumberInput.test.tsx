import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { NumberInput } from './NumberInput'

function ControlledNumberInput({
  initial = 5,
  min = 0,
  max = 10,
  step = 1,
  onChange,
}: {
  initial?: number
  min?: number
  max?: number
  step?: number
  onChange?: (val: number) => void
}) {
  const [val, setVal] = useState(initial)
  return (
    <NumberInput
      value={val}
      min={min}
      max={max}
      step={step}
      onChange={(next) => {
        setVal(next)
        onChange?.(next)
      }}
    />
  )
}

describe('NumberInput Component', () => {
  it('renders spinbutton with min, max, valuenow attributes', () => {
    render(<ControlledNumberInput initial={5} min={1} max={10} />)
    const spinbutton = screen.getByRole('spinbutton')
    expect(spinbutton).toHaveValue(5)
    expect(spinbutton).toHaveAttribute('aria-valuenow', '5')
    expect(spinbutton).toHaveAttribute('aria-valuemin', '1')
    expect(spinbutton).toHaveAttribute('aria-valuemax', '10')
  })

  it('increments value when plus stepper button is clicked', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<ControlledNumberInput initial={5} onChange={handleChange} />)

    const plusBtn = screen.getByRole('button', { name: 'Tăng giá trị' })
    await user.click(plusBtn)

    expect(handleChange).toHaveBeenCalledWith(6)
  })

  it('decrements value when minus stepper button is clicked', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<ControlledNumberInput initial={5} onChange={handleChange} />)

    const minusBtn = screen.getByRole('button', { name: 'Giảm giá trị' })
    await user.click(minusBtn)

    expect(handleChange).toHaveBeenCalledWith(4)
  })

  it('respects min clamp and disables decrement at boundary', () => {
    render(<ControlledNumberInput initial={0} min={0} />)
    const minusBtn = screen.getByRole('button', { name: 'Giảm giá trị' })
    expect(minusBtn).toBeDisabled()
  })

  it('handles keyboard ArrowUp and ArrowDown keys', () => {
    const handleChange = vi.fn()
    render(<ControlledNumberInput initial={5} onChange={handleChange} />)
    const spinbutton = screen.getByRole('spinbutton')

    fireEvent.keyDown(spinbutton, { key: 'ArrowUp' })
    expect(handleChange).toHaveBeenLastCalledWith(6)

    // After updating to 6, ArrowDown decrements back to 5
    fireEvent.keyDown(spinbutton, { key: 'ArrowDown' })
    expect(handleChange).toHaveBeenLastCalledWith(5)
  })
})
