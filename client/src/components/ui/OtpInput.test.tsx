import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { OtpInput } from './OtpInput'

function ControlledOtp({ length = 6, onChange }: { length?: number; onChange?: (val: string[]) => void }) {
  const [val, setVal] = useState<string[]>(new Array(length).fill(''))
  return (
    <OtpInput
      value={val}
      length={length}
      onChange={(next) => {
        setVal(next)
        onChange?.(next)
      }}
    />
  )
}

describe('OtpInput Component', () => {
  it('renders the correct number of input slots with accessible labels', () => {
    render(<ControlledOtp length={6} />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(6)
    expect(inputs[0]).toHaveAttribute('aria-label', 'OTP digit 1 of 6')
    expect(inputs[5]).toHaveAttribute('aria-label', 'OTP digit 6 of 6')
  })

  it('allows typing digits and auto-advances focus to next slot', async () => {
    const user = userEvent.setup()
    render(<ControlledOtp length={4} />)
    const inputs = screen.getAllByRole('textbox')

    await user.type(inputs[0], '1')
    expect(inputs[0]).toHaveValue('1')
    expect(inputs[1]).toHaveFocus()

    await user.type(inputs[1], '2')
    expect(inputs[1]).toHaveValue('2')
    expect(inputs[2]).toHaveFocus()
  })

  it('ignores non-digit inputs', async () => {
    const user = userEvent.setup()
    render(<ControlledOtp length={4} />)
    const inputs = screen.getAllByRole('textbox')

    await user.type(inputs[0], 'a')
    expect(inputs[0]).toHaveValue('')
  })

  it('navigates back on Backspace when empty', async () => {
    const user = userEvent.setup()
    render(<ControlledOtp length={4} />)
    const inputs = screen.getAllByRole('textbox')

    await user.type(inputs[0], '1')
    expect(inputs[1]).toHaveFocus()

    await user.keyboard('{Backspace}')
    expect(inputs[0]).toHaveFocus()
  })

  it('handles paste of full OTP code', () => {
    const handleChange = vi.fn()
    render(<ControlledOtp length={6} onChange={handleChange} />)
    const inputs = screen.getAllByRole('textbox')

    fireEvent.paste(inputs[0], {
      clipboardData: {
        getData: () => '123456',
      },
    })

    expect(handleChange).toHaveBeenCalledWith(['1', '2', '3', '4', '5', '6'])
  })
})
