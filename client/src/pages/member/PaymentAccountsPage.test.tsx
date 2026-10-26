import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClientProvider } from '@tanstack/react-query'
import { createTestQueryClient } from '@/test/query-test-utils'
import { useAuthStore } from '@/stores/authStore'
import paymentAccountService from '@/services/paymentAccount.service'
import type { PaymentAccount } from '@/types/payment-account'
import PaymentAccountsPage from './PaymentAccountsPage'

vi.mock('@/services/paymentAccount.service', () => ({
  default: {
    list: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
    setDefault: vi.fn(),
  },
}))

const mockAccounts: PaymentAccount[] = [
  {
    accountId: 1,
    memberId: 'm-100',
    type: 'bank_card',
    provider: 'Vietcombank',
    accountRef: '9876543210',
    label: 'Thẻ Vietcombank chính',
    isDefault: true,
    createdAt: '2026-10-01T00:00:00.000Z',
  },
]

describe('PaymentAccountsPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({
      user: {
        userId: 'user-1',
        fullName: 'Nguyen Van A',
        email: 'vana@test.com',
        roles: ['member'],
        memberId: 'm-100',
      },
      token: 'mock-token',
    })
    vi.mocked(paymentAccountService.list).mockResolvedValue(mockAccounts)
  })

  function renderPage() {
    const testQueryClient = createTestQueryClient()
    return render(
      <QueryClientProvider client={testQueryClient}>
        <PaymentAccountsPage />
      </QueryClientProvider>
    )
  }

  it('renders payment accounts list and add account form', async () => {
    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Thẻ Vietcombank chính')).toBeInTheDocument()
    })

    expect(screen.getByRole('form', { name: /thêm tài khoản|add account/i })).toBeInTheDocument()
  })

  it('allows creating a new payment account', async () => {
    const user = userEvent.setup()
    vi.mocked(paymentAccountService.create).mockResolvedValue({
      accountId: 2,
      memberId: 'm-100',
      type: 'bank_card',
      provider: 'BIDV',
      accountRef: '1234567890',
      label: 'BIDV Phụ',
      isDefault: false,
      createdAt: '2026-10-02T00:00:00.000Z',
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Thẻ Vietcombank chính')).toBeInTheDocument()
    })

    const bankInput = screen.getByPlaceholderText(/Vietcombank, BIDV/i)
    await user.type(bankInput, 'BIDV')

    const accNoInput = screen.getByPlaceholderText('1234567890')
    await user.type(accNoInput, '1234567890')

    const saveBtn = screen.getByRole('button', { name: /lưu tài khoản|save/i })
    await user.click(saveBtn)

    expect(paymentAccountService.create).toHaveBeenCalledWith('m-100', expect.objectContaining({
      type: 'bank_card',
      provider: 'BIDV',
      accountRef: '1234567890',
    }))
  })
})
