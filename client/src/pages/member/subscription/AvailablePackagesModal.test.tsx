import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AvailablePackagesModal } from './AvailablePackagesModal'
import i18n from '@/lib/i18n'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'

vi.mock('@/services/package.service', () => ({
  default: {
    list: vi.fn(),
  },
}))

const mockedPackageList = vi.mocked(packageService.list)

const MOCK_PACKAGES: Package[] = [
  {
    packageId: '1',
    packageCode: 'BASIC',
    name: 'Gói Cơ Bản',
    durationDays: 30,
    price: '300000.00',
    status: 'active',
    stats: null,
    benefits: '["Tủ đồ cá nhân", "Nước uống"]',
    includesPt: false,
    deletedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    packageId: '2',
    packageCode: 'VIP_PT',
    name: 'Gói VIP Kèm PT',
    durationDays: 60,
    price: '1200000.00',
    status: 'active',
    stats: null,
    benefits: '["HLV riêng", "Khăn tập"]',
    includesPt: true,
    deletedAt: null,
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    packageId: '3',
    packageCode: 'ADVANCED',
    name: 'Gói Nâng Cao',
    durationDays: 90,
    price: '800000.00',
    status: 'active',
    stats: null,
    benefits: null,
    includesPt: false,
    deletedAt: null,
    createdAt: '2026-01-03T00:00:00.000Z',
  },
]

describe('AvailablePackagesModal', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('vi')
    vi.clearAllMocks()
    mockedPackageList.mockResolvedValue({
      data: MOCK_PACKAGES,
      meta: { page: 1, pageSize: 10, total: MOCK_PACKAGES.length },
    })
  })

  it('loads and renders active packages when opened', async () => {
    render(<AvailablePackagesModal open={true} onClose={vi.fn()} />)

    await waitFor(() => {
      expect(mockedPackageList).toHaveBeenCalledWith({ status: 'active' })
    })

    expect(await screen.findByText('Gói Cơ Bản', {}, { timeout: 3000 })).toBeInTheDocument()
    expect(screen.getByText('Gói VIP Kèm PT')).toBeInTheDocument()
    expect(screen.getByText('Gói Nâng Cao')).toBeInTheDocument()
  })

  it('filters packages by search input', async () => {
    render(<AvailablePackagesModal open={true} onClose={vi.fn()} />)

    await screen.findByText('Gói Cơ Bản', {}, { timeout: 3000 })

    const searchInput = screen.getByPlaceholderText('Tìm tên gói...')
    fireEvent.change(searchInput, { target: { value: 'VIP' } })

    await waitFor(() => {
      expect(screen.queryByText('Gói Cơ Bản')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Gói VIP Kèm PT')).toBeInTheDocument()
    expect(screen.queryByText('Gói Nâng Cao')).not.toBeInTheDocument()
  })

  it('cycles through PT filter (all -> with PT -> without PT -> all)', async () => {
    render(<AvailablePackagesModal open={true} onClose={vi.fn()} />)

    await screen.findByText('Gói Cơ Bản', {}, { timeout: 3000 })

    // Initial: shows all
    expect(screen.getByText('Gói Cơ Bản')).toBeInTheDocument()
    expect(screen.getByText('Gói VIP Kèm PT')).toBeInTheDocument()

    // 1st click: Có PT
    const filterBtn = screen.getByRole('button', { name: /Lọc PT/i })
    fireEvent.click(filterBtn)

    expect(screen.getByText('Gói VIP Kèm PT')).toBeInTheDocument()
    expect(screen.queryByText('Gói Cơ Bản')).not.toBeInTheDocument()

    // 2nd click: Không PT
    const withPtBtn = screen.getByRole('button', { name: /Có PT/i })
    fireEvent.click(withPtBtn)

    expect(screen.getByText('Gói Cơ Bản')).toBeInTheDocument()
    expect(screen.getByText('Gói Nâng Cao')).toBeInTheDocument()
    expect(screen.queryByText('Gói VIP Kèm PT')).not.toBeInTheDocument()

    // 3rd click: Reset to all
    const withoutPtBtn = screen.getByRole('button', { name: /Không PT/i })
    fireEvent.click(withoutPtBtn)

    expect(screen.getByText('Gói Cơ Bản')).toBeInTheDocument()
    expect(screen.getByText('Gói VIP Kèm PT')).toBeInTheDocument()
  })

  it('toggles sort order between A-Z and Z-A', async () => {
    render(<AvailablePackagesModal open={true} onClose={vi.fn()} />)

    await screen.findByText('Gói Cơ Bản', {}, { timeout: 3000 })

    const sortBtn = screen.getByRole('button', { name: /A → Z/i })
    fireEvent.click(sortBtn)

    expect(screen.getByRole('button', { name: /Z → A/i })).toBeInTheDocument()
  })
})
