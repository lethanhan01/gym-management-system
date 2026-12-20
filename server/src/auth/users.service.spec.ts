import { Prisma } from '@prisma/client'
import { UsersService } from './users.service'

const mockPrisma = {
  user: { findFirst: jest.fn() },
  recoverConnection: jest.fn(),
}

const baseUser = {
  userId: 1n,
  email: 'owner@gym.local',
  passwordHash: 'hash',
  status: 'active',
  lineId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
}

describe('UsersService', () => {
  let service: UsersService

  beforeEach(() => {
    service = new UsersService(mockPrisma as any)
    jest.clearAllMocks()
  })

  describe('findByEmailWithRoles', () => {
    it('returns user with roles and active profile IDs mapped from relations', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...baseUser,
        groups: [{ group: { name: 'owner' } }, { group: { name: 'staff' } }],
        member: { memberId: 12n, memberCode: 'MEM-2026-000012' },
        staff: { staffId: 3n },
      })

      const result = await service.findByEmailWithRoles('owner@gym.local')

      expect(result).not.toBeNull()
      expect(result!.email).toBe('owner@gym.local')
      expect(result!.roles).toEqual(['owner', 'staff'])
      expect(result!.memberId).toBe(12n)
      expect(result!.memberCode).toBe('MEM-2026-000012')
      expect(result!.staffId).toBe(3n)
    })

    it('returns null when no user with that email exists', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      expect(await service.findByEmailWithRoles('nobody@gym.local')).toBeNull()
    })

    it('queries normalized or legacy email AND deletedAt: null to exclude soft-deleted users', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      await service.findByEmailWithRoles('test@example.com')

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            deletedAt: null,
            OR: [{ emailNormalized: 'test@example.com' }, { email: 'test@example.com' }],
          }),
        })
      )
    })

    it('returns empty roles array when user belongs to no groups', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({ ...baseUser, groups: [] })

      const result = await service.findByEmailWithRoles('owner@gym.local')

      expect(result!.roles).toEqual([])
    })

    it('does not expose Prisma relation fields on returned object', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...baseUser,
        groups: [{ group: { name: 'owner' } }],
        member: { memberId: 12n, memberCode: 'MEM-2026-000012' },
        staff: { staffId: 3n },
      })

      const result = await service.findByEmailWithRoles('owner@gym.local')

      expect((result as any).groups).toBeUndefined()
      expect((result as any).member).toBeUndefined()
      expect((result as any).staff).toBeUndefined()
    })

    it('includes group, member, and staff relations in Prisma query', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      await service.findByEmailWithRoles('test@example.com')

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          include: expect.objectContaining({
            groups: expect.anything(),
            member: expect.anything(),
            staff: expect.anything(),
          }),
        })
      )
    })

    it('recovers connection and retries once when transient error occurs', async () => {
      mockPrisma.recoverConnection.mockResolvedValue(true)
      mockPrisma.user.findFirst
        .mockRejectedValueOnce(new Error('read ETIMEDOUT from database'))
        .mockResolvedValueOnce({
          ...baseUser,
          groups: [{ group: { name: 'owner' } }],
          member: null,
          staff: { staffId: 5n },
        })

      const result = await service.findByEmailWithRoles('owner@gym.local')

      expect(mockPrisma.recoverConnection).toHaveBeenCalledTimes(1)
      expect(mockPrisma.user.findFirst).toHaveBeenCalledTimes(2)
      expect(result!.staffId).toBe(5n)
    })

    it('does not call recoverConnection on P2024 connection pool timeout', async () => {
      const poolError = new Prisma.PrismaClientKnownRequestError('database failure', {
        code: 'P2024',
        clientVersion: 'test',
      })
      mockPrisma.user.findFirst.mockRejectedValue(poolError)

      await expect(service.findByEmailWithRoles('owner@gym.local')).rejects.toBe(poolError)
      expect(mockPrisma.recoverConnection).not.toHaveBeenCalled()
    })
  })

  describe('findByLineIdWithRoles', () => {
    it('returns user with roles and active profile IDs when found by lineId', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...baseUser,
        lineId: 'U1234567890',
        groups: [{ group: { name: 'member' } }],
        member: { memberId: 21n, memberCode: 'MEM-2026-000021' },
        staff: null,
      })

      const result = await service.findByLineIdWithRoles('U1234567890')

      expect(result).not.toBeNull()
      expect(result!.roles).toEqual(['member'])
      expect(result!.memberId).toBe(21n)
      expect(result!.memberCode).toBe('MEM-2026-000021')
      expect(result!.staffId).toBeNull()
      expect((result as any).groups).toBeUndefined()
      expect((result as any).member).toBeUndefined()
      expect((result as any).staff).toBeUndefined()
    })

    it('returns null when no user with that lineId exists', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      expect(await service.findByLineIdWithRoles('UNKNOWN')).toBeNull()
    })

    it('queries with lineId AND deletedAt: null', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      await service.findByLineIdWithRoles('U999')

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ lineId: 'U999', deletedAt: null }),
        })
      )
    })

    it('recovers connection and retries once when transient error occurs', async () => {
      mockPrisma.recoverConnection.mockResolvedValue(true)
      mockPrisma.user.findFirst
        .mockRejectedValueOnce(
          new Prisma.PrismaClientKnownRequestError('server closed connection', {
            code: 'P1017',
            clientVersion: 'test',
          })
        )
        .mockResolvedValueOnce({
          ...baseUser,
          lineId: 'U1234567890',
          groups: [{ group: { name: 'member' } }],
          member: { memberId: 21n, memberCode: 'MEM-2026-000021' },
          staff: null,
        })

      const result = await service.findByLineIdWithRoles('U1234567890')

      expect(mockPrisma.recoverConnection).toHaveBeenCalledTimes(1)
      expect(mockPrisma.user.findFirst).toHaveBeenCalledTimes(2)
      expect(result!.memberId).toBe(21n)
    })

    it('does not call recoverConnection on P2024 connection pool timeout', async () => {
      const poolError = new Prisma.PrismaClientKnownRequestError('database failure', {
        code: 'P2024',
        clientVersion: 'test',
      })
      mockPrisma.user.findFirst.mockRejectedValue(poolError)

      await expect(service.findByLineIdWithRoles('U1234567890')).rejects.toBe(poolError)
      expect(mockPrisma.recoverConnection).not.toHaveBeenCalled()
    })
  })

  describe('collision lookups', () => {
    it('finds email collisions without excluding soft-deleted users', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      await service.findByEmailIncludingDeleted('test@example.com')

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith({
        where: { OR: [{ emailNormalized: 'test@example.com' }, { email: 'test@example.com' }] },
      })
    })

    it('finds LINE collisions without excluding soft-deleted users', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      await service.findByLineIdIncludingDeleted('U999')

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith({ where: { lineId: 'U999' } })
    })
  })

  describe('findByIdWithRoles', () => {
    it('returns user with roles and active profile IDs when profiles exist', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...baseUser,
        groups: [{ group: { name: 'member' } }],
        member: { memberId: 42n },
        staff: { staffId: 7n },
      })

      const result = await service.findByIdWithRoles(1n)

      expect(result).not.toBeNull()
      expect(result!.roles).toEqual(['member'])
      expect(result!.memberId).toBe(42n)
      expect(result!.staffId).toBe(7n)
    })

    it('returns null memberId when user has no Member record', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...baseUser,
        groups: [{ group: { name: 'staff' } }],
        member: null,
        staff: null,
      })

      const result = await service.findByIdWithRoles(1n)

      expect(result!.memberId).toBeNull()
      expect(result!.staffId).toBeNull()
    })

    it('returns null when user does not exist', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      expect(await service.findByIdWithRoles(999n)).toBeNull()
    })

    it('queries with userId AND deletedAt: null', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null)

      await service.findByIdWithRoles(5n)

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ userId: 5n, deletedAt: null }),
        })
      )
    })

    it('does not expose Prisma relation fields on returned object', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        ...baseUser,
        groups: [{ group: { name: 'owner' } }],
        member: null,
        staff: null,
      })

      const result = await service.findByIdWithRoles(1n)

      expect((result as any).groups).toBeUndefined()
      expect((result as any).member).toBeUndefined()
      expect((result as any).staff).toBeUndefined()
    })

    it('recovers connection and retries when transient error occurs', async () => {
      mockPrisma.recoverConnection.mockResolvedValue(true)
      mockPrisma.user.findFirst
        .mockRejectedValueOnce(new Error('Engine is not yet connected.'))
        .mockResolvedValueOnce({
          ...baseUser,
          groups: [{ group: { name: 'owner' } }],
          member: null,
          staff: null,
        })

      const result = await service.findByIdWithRoles(1n)

      expect(mockPrisma.recoverConnection).toHaveBeenCalledTimes(1)
      expect(result).not.toBeNull()
      expect(result!.roles).toEqual(['owner'])
    })

    it('rethrows error when connection recovery fails', async () => {
      mockPrisma.recoverConnection.mockResolvedValue(false)
      mockPrisma.user.findFirst.mockRejectedValue(new Error('Engine is not yet connected.'))

      await expect(service.findByIdWithRoles(1n)).rejects.toThrow('Engine is not yet connected.')
      expect(mockPrisma.recoverConnection).toHaveBeenCalledTimes(1)
    })

    it('does not call recoverConnection on P2024 connection pool timeout', async () => {
      const poolError = new Prisma.PrismaClientKnownRequestError('database failure', {
        code: 'P2024',
        clientVersion: 'test',
      })
      mockPrisma.user.findFirst.mockRejectedValue(poolError)

      await expect(service.findByIdWithRoles(1n)).rejects.toBe(poolError)
      expect(mockPrisma.recoverConnection).not.toHaveBeenCalled()
    })
  })
})
