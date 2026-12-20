import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import EquipmentPage from './EquipmentPage'
import { renderWithQueryClient } from '@/test/query-test-utils'
import { facilityService } from '@/services/facility.service'

vi.mock('@/services/facility.service', () => ({
  facilityService: {
    listRooms: vi.fn(),
    listEquipment: vi.fn(),
    listMaintenanceLogs: vi.fn(),
    getEquipment: vi.fn(),
    createMaintenanceLog: vi.fn(),
    resolveMaintenanceLog: vi.fn(),
  },
}))

describe('Staff EquipmentPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads rooms and equipment list via TanStack Query', async () => {
    vi.mocked(facilityService.listRooms).mockResolvedValue([
      { roomId: 'r1', name: 'Cardio Zone', roomCode: 'R01', roomType: 'cardio', capacity: 20, description: null },
    ])
    vi.mocked(facilityService.listEquipment).mockResolvedValue({
      data: [
        {
          equipmentId: 'e1',
          equipmentCode: 'EQ-01',
          name: 'Treadmill Pro',
          roomId: 'r1',
          roomName: 'Cardio Zone',
          status: 'active',
          importDate: '2025-01-01',
          warrantyUntil: '2027-01-01',
        },
      ],
      total: 1,
      totalPages: 1,
    })

    renderWithQueryClient(
      <MemoryRouter>
        <EquipmentPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByText('Treadmill Pro').length).toBeGreaterThan(0)
      expect(facilityService.listRooms).toHaveBeenCalledTimes(1)
      expect(facilityService.listEquipment).toHaveBeenCalledTimes(1)
    })
  })
})
