import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import i18n from '@/lib/i18n'
import TransactionInvoicesPage from './TransactionInvoicesPage'
import paymentService, { type Payment, type PaymentsListResult } from '@/services/payment.service'

vi.mock('@/services/payment.service', () => ({
  default: {
    list: vi.fn(),
  },
}))

// Mock DOM APIs required by Radix UI Select in JSDOM
window.HTMLElement.prototype.scrollIntoView = vi.fn()
window.HTMLElement.prototype.hasPointerCapture = vi.fn(() => false)
window.HTMLElement.prototype.releasePointerCapture = vi.fn()

// Mock URL methods for export download
window.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
window.URL.revokeObjectURL = vi.fn()

const translate = i18n.t.bind(i18n) as unknown as (
  key: string,
  opts?: Record<string, unknown>
) => string
const tOwner = (key: string, opts?: Record<string, unknown>) => translate(`owner:${key}`, opts)
const tCommon = (key: string, opts?: Record<string, unknown>) => translate(`common:${key}`, opts)

const mockPayments: Payment[] = [
  {
    paymentId: '101',
    memberId: '1',
    subscriptionId: '201',
    packageName: 'Gói Tập VIP 1 Tháng',
    amount: '1500000',
    method: 'cash',
    status: 'success',
    transactionReference: 'TXN-101',
    paidAt: '2026-10-10T10:00:00.000Z',
    canRefund: true,
    member: {
      memberId: '1',
      memberCode: 'MEM001',
      fullName: 'Le Thi Hoa',
    },
    staff: {
      staffId: '5',
      staffCode: 'STF005',
      fullName: 'Nguyen Van B',
      source: 'subscription',
    },
  },
  {
    paymentId: '102',
    memberId: '2',
    subscriptionId: '202',
    packageName: 'Gói Yoga Cơ Bản',
    amount: '800000',
    method: 'bank_card',
    status: 'failed',
    transactionReference: 'TXN-102',
    paidAt: '2026-10-11T14:30:00.000Z',
    canRefund: false,
    member: {
      memberId: '2',
      memberCode: 'MEM002',
      fullName: 'Tran Van Nam',
    },
    staff: null,
  },
]

const mockListResult: PaymentsListResult = {
  data: mockPayments,
  meta: {
    page: 1,
    pageSize: 12,
    totalItems: 2,
    totalPages: 1,
  },
}

describe('TransactionInvoicesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(paymentService.list).mockResolvedValue(mockListResult)
  })

  it('renders 3 KPI stat cards and invoice transaction table with data', async () => {
    render(<TransactionInvoicesPage />)

    // Verify header title
    expect(await screen.findByText(tOwner('reports.invoices.title'))).toBeInTheDocument()

    // Verify 3 KPI cards
    expect(screen.getByText(tOwner('reports.invoices.kpi.totalTransactions'))).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.invoices.kpi.pageTotal'))).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.invoices.kpi.refundable'))).toBeInTheDocument()

    // Verify transaction codes in table
    expect(await screen.findByText('TXN-101')).toBeInTheDocument()
    expect(screen.getByText('TXN-102')).toBeInTheDocument()

    // Verify member names
    expect(screen.getByText('Le Thi Hoa')).toBeInTheDocument()
    expect(screen.getByText('Tran Van Nam')).toBeInTheDocument()

    // Verify package names
    expect(screen.getByText('Gói Tập VIP 1 Tháng')).toBeInTheDocument()
    expect(screen.getByText('Gói Yoga Cơ Bản')).toBeInTheDocument()
  })

  it('filters by payment method and updates table results', async () => {
    render(<TransactionInvoicesPage />)

    expect(await screen.findByText('TXN-101')).toBeInTheDocument()

    // Open Payment Method Radix select trigger
    const methodTrigger = screen.getByRole('combobox', {
      name: tOwner('reports.invoices.filter.method'),
    })
    fireEvent.click(methodTrigger)

    // Select cash option
    const cashOption = await screen.findByRole('option', {
      name: tOwner('reports.revenue.paymentMethod.cash'),
    })
    fireEvent.click(cashOption)

    // Verify paymentService.list is called with method 'cash'
    await waitFor(() => {
      expect(paymentService.list).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'cash',
        })
      )
    })
  })

  it('filters by payment status and updates table results', async () => {
    render(<TransactionInvoicesPage />)

    expect(await screen.findByText('TXN-101')).toBeInTheDocument()

    // Open Payment Status Radix select trigger
    const statusTrigger = screen.getByRole('combobox', {
      name: tOwner('reports.invoices.filter.status'),
    })
    fireEvent.click(statusTrigger)

    // Select failed option
    const failedOption = await screen.findByRole('option', {
      name: tOwner('reports.invoices.filterStatus.failed'),
    })
    fireEvent.click(failedOption)

    // Verify paymentService.list is called with status 'failed'
    await waitFor(() => {
      expect(paymentService.list).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'failed',
        })
      )
    })
  })

  it('opens transaction detail modal on click and closes properly', async () => {
    render(<TransactionInvoicesPage />)

    expect(await screen.findByText('TXN-101')).toBeInTheDocument()

    // Find and click the detail button for TXN-101
    const detailButtons = screen.getAllByTitle(tOwner('reports.invoices.table.detail'))
    fireEvent.click(detailButtons[0])

    // Verify modal title appears
    expect(await screen.findByText(tOwner('reports.invoices.detailModal.title'))).toBeInTheDocument()

    // Verify modal content includes transaction reference
    expect(screen.getByText('TXN-101', { selector: '.rogym-detail-item__value' })).toBeInTheDocument()

    // Click the Close button inside modal dialog footer
    const dialog = screen.getByRole('dialog')
    const closeButtons = within(dialog).getAllByRole('button', { name: tCommon('button.close') })
    fireEvent.click(closeButtons[closeButtons.length - 1])

    // Verify modal is closed
    await waitFor(() => {
      expect(screen.queryByText(tOwner('reports.invoices.detailModal.title'))).not.toBeInTheDocument()
    })
  })

  it('handles error state gracefully with retry button', async () => {
    vi.mocked(paymentService.list).mockRejectedValueOnce(new Error('Network error'))

    render(<TransactionInvoicesPage />)

    // Verify error state appears
    expect(await screen.findByText('Network error')).toBeInTheDocument()

    // Click retry button
    vi.mocked(paymentService.list).mockResolvedValueOnce(mockListResult)
    const retryButton = screen.getByText(tCommon('button.retry'))
    fireEvent.click(retryButton)

    // Verify table loads data after retry
    expect(await screen.findByText('TXN-101')).toBeInTheDocument()
  })
})
