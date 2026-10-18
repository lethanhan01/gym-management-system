import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/lib/i18n'
import { StudentCombobox } from './StudentCombobox'
import type { TrainerStudentSummary } from '@/services/member.service'

const mockStudents: TrainerStudentSummary[] = [
  {
    memberId: 'm1',
    memberCode: 'MEM001',
    fullName: 'Nguyen Van A',
    email: 'a@example.com',
    status: 'active',
  },
  {
    memberId: 'm2',
    memberCode: 'MEM002',
    fullName: 'Tran Thi B',
    email: 'b@example.com',
    status: 'active',
  },
] as unknown as TrainerStudentSummary[]

describe('StudentCombobox', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('vi')
  })

  it('renders placeholder when value is empty', () => {
    render(<StudentCombobox students={mockStudents} value="" onChange={vi.fn()} />)

    const select = screen.getByRole('combobox')
    expect(select).toBeInTheDocument()
    expect(select).toHaveTextContent('Chọn học viên')
  })

  it('displays selected student text correctly', () => {
    render(<StudentCombobox students={mockStudents} value="m1" onChange={vi.fn()} />)

    const select = screen.getByRole('combobox')
    expect(select).toHaveTextContent('MEM001 - Nguyen Van A')
  })

  it('supports disabled state', () => {
    render(<StudentCombobox students={mockStudents} value="" onChange={vi.fn()} disabled />)

    const select = screen.getByRole('combobox')
    expect(select).toBeDisabled()
  })
})
