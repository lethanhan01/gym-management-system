import { Injectable } from '@nestjs/common'
import { User } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { normalizeEmail } from '../common/normalization'
import { isTransientDatabaseError } from '../prisma/database-errors'

export type Role = 'owner' | 'staff' | 'trainer' | 'member'

export interface UserWithRoles extends User {
  roles: Role[]
  memberId?: bigint | null
  memberCode?: string | null
  staffId?: bigint | null
}

/**
 * Service quan ly tai khoan (su dung boi AuthModule va cac module nghiep vu).
 * Roles cua user duoc lay tu join: users -> user_groups -> groups
 * (vai tro group.name la 1 trong 4 vai tro: owner | staff | trainer | member).
 *
 * Tat ca method deu filter deleted_at IS NULL — user da soft-delete khong duoc tra ve.
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Tim user theo email kem danh sach role (de issue JWT). Khong tra user da xoa. */
  async findByEmailWithRoles(email: string): Promise<UserWithRoles | null> {
    try {
      return await this.fetchByEmailWithRoles(email)
    } catch (error) {
      if (isTransientDatabaseError(error) && typeof this.prisma.recoverConnection === 'function') {
        const recovered = await this.prisma.recoverConnection()
        if (recovered) {
          return await this.fetchByEmailWithRoles(email)
        }
      }
      throw error
    }
  }

  private async fetchByEmailWithRoles(email: string): Promise<UserWithRoles | null> {
    const normalized = normalizeEmail(email)
    const row = await this.prisma.user.findFirst({
      where: { deletedAt: null, OR: [{ emailNormalized: normalized }, { email: normalized }] },
      include: {
        groups: { include: { group: true } },
      },
    })
    if (!row) return null

    const { groups, ...user } = row
    return {
      ...user,
      roles: groups.map((ug) => ug.group.name as Role),
    }
  }

  /** Tim user theo email, bao gom ca user da soft-delete (chi dung de phat hien collision). */
  async findByEmailIncludingDeleted(email: string): Promise<User | null> {
    const normalized = normalizeEmail(email)
    return this.prisma.user.findFirst({
      where: { OR: [{ emailNormalized: normalized }, { email: normalized }] },
    })
  }

  /** Tim user theo lineId kem danh sach role (de issue JWT cho LINE login). Khong tra user da xoa. */
  async findByLineIdWithRoles(lineId: string): Promise<UserWithRoles | null> {
    const row = await this.prisma.user.findFirst({
      where: { lineId, deletedAt: null },
      include: {
        groups: { include: { group: true } },
      },
    })
    if (!row) return null

    const { groups, ...user } = row
    return {
      ...user,
      roles: groups.map((ug) => ug.group.name as Role),
    }
  }

  /** Tim user theo LINE ID, bao gom ca user da soft-delete (chi dung de phat hien collision). */
  async findByLineIdIncludingDeleted(lineId: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { lineId } })
  }

  /**
   * Tim user theo user_id kem roles va profile dang hoat dong.
   * Duoc dung boi JWT strategy de request.user luon phan anh trang thai hien tai
   * trong database, thay vi tin cac role/profile claim cu trong token.
   */
  async findByIdWithRoles(userId: bigint): Promise<UserWithRoles | null> {
    try {
      return await this.fetchUserWithRoles(userId)
    } catch (error) {
      if (isTransientDatabaseError(error) && typeof this.prisma.recoverConnection === 'function') {
        const recovered = await this.prisma.recoverConnection()
        if (recovered) {
          return await this.fetchUserWithRoles(userId)
        }
      }
      throw error
    }
  }

  private async fetchUserWithRoles(userId: bigint): Promise<UserWithRoles | null> {
    const row = await this.prisma.user.findFirst({
      where: { userId, deletedAt: null },
      include: {
        groups: { include: { group: true } },
        member: { where: { deletedAt: null }, select: { memberId: true, memberCode: true } },
        staff: { where: { deletedAt: null }, select: { staffId: true } },
      },
    })
    if (!row) return null

    const { groups, member, staff, ...user } = row
    return {
      ...user,
      roles: groups.map((ug) => ug.group.name as Role),
      memberId: member?.memberId ?? null,
      memberCode: member?.memberCode ?? null,
      staffId: staff?.staffId ?? null,
    }
  }
}
