import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { ConversationStatus, MessageType, Prisma } from '@prisma/client'
import * as fs from 'node:fs'
import { join } from 'node:path'
import type { LineFlexMessage } from '../line-messaging/line-flex-builder'
import { PrismaService } from '../prisma/prisma.service'
import {
  ChatMessageResponseDto,
  ConversationSummaryDto,
  MessagesListResponseDto,
  QueryMessagesDto,
} from './dto'

export interface ChatUploadedFile {
  filename: string
  originalname: string
  mimetype: string
  size: number
  path?: string
}

export type MemberChatEligibility =
  | 'NO_ACTIVE_SUBSCRIPTION'
  | 'NO_PT_PACKAGE'
  | 'PT_NOT_SELECTED'
  | 'READY'

export interface ActiveMemberConversationResponse {
  eligibility: MemberChatEligibility
  conversation: ConversationSummaryDto | null
  primaryTrainer: {
    staffId: string
    userId: string
    fullName: string
    avatarUrl: string | null
    position?: string | null
    specialty?: string | null
  } | null
}

function todayVN(): Date {
  const s = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })
  return new Date(s)
}

function buildJapaneseTrainerGreeting(memberName: string, trainerName: string): string {
  const trimmedMember = memberName.trim()
  const memberAddressing = trimmedMember ? `${trimmedMember}様` : 'お客様'
  const safeTrainer = trainerName.trim() || '担当トレーナー'
  return `${memberAddressing}、はじめまして！担当トレーナーの${safeTrainer}です。これから目標達成に向けて一緒に頑張っていきましょう！ご質問があればいつでもメッセージしてください。`
}

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Tìm hoặc tạo mới cuộc trò chuyện giữa Member và PT chính.
   * Nếu đã tồn tại nhưng ở trạng thái archived thì kích hoạt lại thành active.
   */
  async getOrCreateActiveConversation(memberId: bigint, trainerStaffId: bigint) {
    const existing = await this.prisma.chatConversation.findUnique({
      where: {
        memberId_trainerStaffId: {
          memberId,
          trainerStaffId,
        },
      },
    })

    if (existing) {
      if (existing.status !== ConversationStatus.active) {
        return this.prisma.chatConversation.update({
          where: { conversationId: existing.conversationId },
          data: { status: ConversationStatus.active },
        })
      }
      return existing
    }

    return this.prisma.chatConversation.create({
      data: {
        memberId,
        trainerStaffId,
        status: ConversationStatus.active,
      },
    })
  }

  /**
   * Lưu trữ cuộc trò chuyện (chuyển sang archived) khi đổi hoặc huỷ PT.
   */
  async archiveConversation(memberId: bigint, trainerStaffId: bigint) {
    const existing = await this.prisma.chatConversation.findUnique({
      where: {
        memberId_trainerStaffId: {
          memberId,
          trainerStaffId,
        },
      },
    })

    if (existing && existing.status === ConversationStatus.active) {
      return this.prisma.chatConversation.update({
        where: { conversationId: existing.conversationId },
        data: { status: ConversationStatus.archived },
      })
    }
    return existing ?? null
  }

  /**
   * Tự động gửi lời chào tiếng Nhật từ Trainer cho Member lần đầu tiên
   * khi cuộc trò chuyện giữa cặp này chưa có bất kỳ tin nhắn nào.
   */
  async sendFirstTimeTrainerGreeting(
    memberId: bigint,
    trainerStaffId: bigint
  ): Promise<ChatMessageResponseDto | null> {
    const [member, trainer] = await Promise.all([
      this.prisma.member.findFirst({
        where: { memberId, deletedAt: null },
        select: { memberId: true, user: { select: { fullName: true } } },
      }),
      this.prisma.staff.findFirst({
        where: { staffId: trainerStaffId, deletedAt: null },
        select: { staffId: true, user: { select: { userId: true, fullName: true } } },
      }),
    ])

    if (!member || !trainer) {
      return null
    }

    const conversation = await this.getOrCreateActiveConversation(memberId, trainerStaffId)
    const messageCount = await this.prisma.chatMessage.count({
      where: { conversationId: conversation.conversationId },
    })

    if (messageCount > 0) {
      return null
    }

    return this.createMessage(
      conversation.conversationId,
      trainer.user.userId,
      buildJapaneseTrainerGreeting(member.user.fullName, trainer.user.fullName),
      MessageType.text
    )
  }

  /**
   * Lấy danh sách tất cả các cuộc trò chuyện của một User (Member hoặc Trainer).
   * Kèm thông tin đối tác trò chuyện, tin nhắn cuối và số tin chưa đọc (unreadCount).
   */
  async getConversationsForUser(
    userId: bigint,
    statusFilter?: ConversationStatus
  ): Promise<ConversationSummaryDto[]> {
    // 1. Tìm bản ghi Member hoặc Staff gắn với userId
    const [member, staff] = await Promise.all([
      this.prisma.member.findUnique({ where: { userId } }),
      this.prisma.staff.findUnique({ where: { userId } }),
    ])

    if (!member && !staff) {
      return []
    }

    // Nếu là Trainer (staff): Đảm bảo tất cả các học viên đang được phân công cho PT này đều có cuộc trò chuyện active
    if (staff) {
      const assignedMembers = await this.prisma.member.findMany({
        where: {
          primaryTrainerId: staff.staffId,
          deletedAt: null,
          user: {
            deletedAt: null,
            status: 'active',
          },
        },
        select: { memberId: true },
      })

      await Promise.all(
        assignedMembers.map((m) =>
          this.getOrCreateActiveConversation(m.memberId, staff.staffId)
        )
      )
    }

    const whereConditions: Prisma.ChatConversationWhereInput[] = []
    if (member) {
      whereConditions.push({ memberId: member.memberId })
    }
    if (staff) {
      whereConditions.push({ trainerStaffId: staff.staffId })
    }

    const where: Prisma.ChatConversationWhereInput = {
      OR: whereConditions,
      ...(statusFilter ? { status: statusFilter } : {}),
    }

    const conversations = await this.prisma.chatConversation.findMany({
      where,
      include: {
        member: {
          include: {
            user: {
              select: {
                userId: true,
                fullName: true,
                avatarFileId: true,
                avatarUrl: true,
              },
            },
          },
        },
        trainer: {
          include: {
            user: {
              select: {
                userId: true,
                fullName: true,
                avatarFileId: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
      orderBy: [{ lastMessageAt: 'desc' }, { updatedAt: 'desc' }],
    })

    // 2. Tính toán unreadCount song song và format DTO cho từng cuộc trò chuyện
    const results = await Promise.all(
      conversations.map(async (conv) => {
        const isMember = member && conv.memberId === member.memberId
        const lastReadAt = isMember ? conv.memberLastReadAt : conv.trainerLastReadAt

        const unreadCount = await this.prisma.chatMessage.count({
          where: {
            conversationId: conv.conversationId,
            senderUserId: { not: userId },
            createdAt: {
              gt: lastReadAt ?? new Date(0),
            },
          },
        })

        const participantUser = isMember ? conv.trainer.user : conv.member.user
        const participantRole = isMember ? ('trainer' as const) : ('member' as const)

        return {
          conversationId: conv.conversationId.toString(),
          status: conv.status,
          participant: {
            userId: participantUser.userId.toString(),
            fullName: participantUser.fullName,
            avatarUrl: participantUser.avatarFileId
              ? `/api/v1/files/${participantUser.avatarFileId}`
              : (participantUser.avatarUrl ?? null),
            role: participantRole,
            memberId: isMember ? undefined : conv.member.memberId.toString(),
            memberCode: isMember ? undefined : conv.member.memberCode,
            staffId: isMember ? conv.trainer.staffId.toString() : undefined,
            specialty: isMember ? conv.trainer.specialty : undefined,
          },
          lastMessageContent: conv.lastMessageContent,
          lastMessageAt: conv.lastMessageAt ? conv.lastMessageAt.toISOString() : null,
          unreadCount,
          createdAt: conv.createdAt.toISOString(),
          updatedAt: conv.updatedAt.toISOString(),
        }
      })
    )

    // 3. Sắp xếp kết quả: Ưu tiên cuộc trò chuyện có tin nhắn mới nhất, các học viên chưa nhắn tin xếp sau theo createdAt mới nhất
    results.sort((a, b) => {
      if (a.lastMessageAt && b.lastMessageAt) {
        return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      }
      if (a.lastMessageAt && !b.lastMessageAt) return -1
      if (!a.lastMessageAt && b.lastMessageAt) return 1
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

    return results
  }

  /**
   * Lấy cuộc trò chuyện active hiện tại của Member với Huấn luyện viên chính.
   * Phân loại điều kiện theo Subscription (4 trạng thái).
   */
  async getActiveConversationForMember(
    userId: bigint
  ): Promise<ActiveMemberConversationResponse> {
    const member = await this.prisma.member.findUnique({
      where: { userId },
      include: {
        primaryTrainer: {
          include: {
            user: {
              select: {
                userId: true,
                fullName: true,
                avatarFileId: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    })

    if (!member) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Hội viên không tồn tại',
      })
    }

    // 1. Kiểm tra Subscription đang hoạt động
    const activeSubscription = await this.prisma.subscription.findFirst({
      where: {
        memberId: member.memberId,
        status: 'active',
        deletedAt: null,
        endDate: { gte: todayVN() },
      },
      include: { package: true },
      orderBy: { endDate: 'desc' },
    })

    if (!activeSubscription) {
      return {
        eligibility: 'NO_ACTIVE_SUBSCRIPTION',
        conversation: null,
        primaryTrainer: null,
      }
    }

    // 2. Kiểm tra gói tập có bao gồm PT hay không
    if (!activeSubscription.package?.includesPt) {
      return {
        eligibility: 'NO_PT_PACKAGE',
        conversation: null,
        primaryTrainer: null,
      }
    }

    // 3. Kiểm tra đã chọn PT chính hay chưa
    if (!member.primaryTrainerId || !member.primaryTrainer) {
      return {
        eligibility: 'PT_NOT_SELECTED',
        conversation: null,
        primaryTrainer: null,
      }
    }

    // 4. Đủ điều kiện (READY): Tự động khởi tạo / kích hoạt cuộc trò chuyện active
    const conversation = await this.getOrCreateActiveConversation(
      member.memberId,
      member.primaryTrainerId
    )

    const unreadCount = await this.prisma.chatMessage.count({
      where: {
        conversationId: conversation.conversationId,
        senderUserId: { not: userId },
        createdAt: {
          gt: conversation.memberLastReadAt ?? new Date(0),
        },
      },
    })

    const trainerParticipant = {
      userId: member.primaryTrainer.user.userId.toString(),
      fullName: member.primaryTrainer.user.fullName,
      avatarUrl: member.primaryTrainer.user.avatarFileId
        ? `/api/v1/files/${member.primaryTrainer.user.avatarFileId}`
        : (member.primaryTrainer.user.avatarUrl ?? null),
      role: 'trainer' as const,
      staffId: member.primaryTrainer.staffId.toString(),
      specialty: member.primaryTrainer.specialty,
    }

    return {
      eligibility: 'READY',
      conversation: {
        conversationId: conversation.conversationId.toString(),
        status: conversation.status,
        participant: trainerParticipant,
        lastMessageContent: conversation.lastMessageContent,
        lastMessageAt: conversation.lastMessageAt ? conversation.lastMessageAt.toISOString() : null,
        unreadCount,
        createdAt: conversation.createdAt.toISOString(),
        updatedAt: conversation.updatedAt.toISOString(),
      },
      primaryTrainer: {
        staffId: member.primaryTrainer.staffId.toString(),
        userId: member.primaryTrainer.user.userId.toString(),
        fullName: member.primaryTrainer.user.fullName,
        avatarUrl: member.primaryTrainer.user.avatarFileId
          ? `/api/v1/files/${member.primaryTrainer.user.avatarFileId}`
          : (member.primaryTrainer.user.avatarUrl ?? null),
        position: member.primaryTrainer.position,
        specialty: member.primaryTrainer.specialty,
      },
    }
  }

  /**
   * Lấy lịch sử tin nhắn của một cuộc trò chuyện hỗ trợ phân trang Cursor-based.
   */
  async getMessages(
    conversationId: bigint,
    userId: bigint,
    query: QueryMessagesDto
  ): Promise<MessagesListResponseDto> {
    const conversation = await this.prisma.chatConversation.findUnique({
      where: { conversationId },
      include: {
        member: true,
        trainer: true,
      },
    })

    if (!conversation) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Cuộc trò chuyện không tồn tại',
      })
    }

    // Bảo mật: Kiểm tra xem user có thuộc cuộc trò chuyện này không
    if (conversation.member.userId !== userId && conversation.trainer.userId !== userId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Bạn không có quyền truy cập cuộc trò chuyện này',
      })
    }

    const limit = Math.min(Math.max(query.limit ?? 50, 1), 100)
    let cursorFilter: Prisma.ChatMessageWhereInput = {}

    if (query.cursor) {
      try {
        const cursorMsgId = BigInt(query.cursor)
        const cursorMsg = await this.prisma.chatMessage.findUnique({
          where: { messageId: cursorMsgId },
          select: { createdAt: true },
        })
        if (cursorMsg) {
          cursorFilter = {
            OR: [
              { createdAt: { lt: cursorMsg.createdAt } },
              { createdAt: cursorMsg.createdAt, messageId: { lt: cursorMsgId } },
            ],
          }
        }
      } catch {
        // Nếu cursor không hợp lệ thì bỏ qua
      }
    }

    // Lấy dư 1 bản ghi để xác định hasMore
    const rawMessages = await this.prisma.chatMessage.findMany({
      where: {
        conversationId,
        ...cursorFilter,
      },
      take: limit + 1,
      orderBy: [{ createdAt: 'desc' }, { messageId: 'desc' }],
      include: {
        senderUser: {
          select: {
            userId: true,
            fullName: true,
            avatarFileId: true,
            avatarUrl: true,
          },
        },
        attachmentFile: {
          select: {
            fileId: true,
            publicUrl: true,
            storagePath: true,
          },
        },
      },
    })

    const hasMore = rawMessages.length > limit
    const messagesToReturn = hasMore ? rawMessages.slice(0, limit) : rawMessages

    // Cursor cho trang tin nhắn cũ hơn tiếp theo là messageId của tin cũ nhất trong trang này
    const nextCursor =
      hasMore && messagesToReturn.length > 0
        ? messagesToReturn[messagesToReturn.length - 1].messageId.toString()
        : null

    // Đảo ngược mảng để client nhận theo thứ tự thời gian tăng dần (asc)
    const formattedMessages: ChatMessageResponseDto[] = [...messagesToReturn]
      .reverse()
      .map((msg) => {
        let attachmentUrl = msg.attachmentFile?.publicUrl ?? null
        if (!attachmentUrl && msg.attachmentFile?.storagePath) {
          attachmentUrl = msg.attachmentFile.storagePath.startsWith('/')
            ? msg.attachmentFile.storagePath
            : `/${msg.attachmentFile.storagePath}`
        }

        return {
          messageId: msg.messageId.toString(),
          conversationId: msg.conversationId.toString(),
          senderUserId: msg.senderUserId.toString(),
          senderName: msg.senderUser.fullName,
          senderAvatarUrl: msg.senderUser.avatarFileId
            ? `/api/v1/files/${msg.senderUser.avatarFileId}`
            : (msg.senderUser.avatarUrl ?? null),
          isSender: msg.senderUserId === userId,
          messageType: msg.messageType,
          content: msg.content,
          flexPayload: (msg.flexPayload as Record<string, unknown> | null) ?? null,
          attachmentUrl,
          createdAt: msg.createdAt.toISOString(),
        }
      })

    return {
      messages: formattedMessages,
      nextCursor,
      hasMore,
    }
  }

  /**
   * Tạo tin nhắn mới (Text hoặc Image) và cập nhật tin nhắn cuối cùng của hội thoại.
   */
  async createMessage(
    conversationId: bigint,
    senderUserId: bigint,
    content: string,
    messageType: MessageType = MessageType.text,
    attachmentFileId?: bigint
  ): Promise<ChatMessageResponseDto> {
    const conversation = await this.prisma.chatConversation.findUnique({
      where: { conversationId },
      include: {
        member: true,
        trainer: true,
      },
    })

    if (!conversation) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Cuộc trò chuyện không tồn tại',
      })
    }

    if (conversation.member.userId !== senderUserId && conversation.trainer.userId !== senderUserId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Bạn không có quyền gửi tin nhắn trong cuộc trò chuyện này',
      })
    }

    if (conversation.status === ConversationStatus.archived) {
      throw new BadRequestException({
        success: false,
        code: 'CONVERSATION_ARCHIVED',
        message: 'Cuộc trò chuyện đã lưu trữ, không thể gửi tin nhắn mới',
      })
    }

    const isMemberSender = conversation.member.userId === senderUserId
    const now = new Date()
    const lastPreview = messageType === MessageType.image ? '[Hình ảnh]' : content.slice(0, 500)

    const [message] = await this.prisma.$transaction([
      this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderUserId,
          messageType,
          content,
          attachmentFileId: attachmentFileId ?? null,
          createdAt: now,
        },
        include: {
          senderUser: {
            select: {
              userId: true,
              fullName: true,
              avatarFileId: true,
              avatarUrl: true,
            },
          },
          attachmentFile: {
            select: {
              fileId: true,
              publicUrl: true,
              storagePath: true,
            },
          },
        },
      }),
      this.prisma.chatConversation.update({
        where: { conversationId },
        data: {
          lastMessageContent: lastPreview,
          lastMessageAt: now,
          ...(isMemberSender ? { memberLastReadAt: now } : { trainerLastReadAt: now }),
        },
      }),
    ])

    let attachmentUrl = message.attachmentFile?.publicUrl ?? null
    if (!attachmentUrl && message.attachmentFile?.storagePath) {
      attachmentUrl = message.attachmentFile.storagePath.startsWith('/')
        ? message.attachmentFile.storagePath
        : `/${message.attachmentFile.storagePath}`
    }

    return {
      messageId: message.messageId.toString(),
      conversationId: message.conversationId.toString(),
      senderUserId: message.senderUserId.toString(),
      senderName: message.senderUser.fullName,
      senderAvatarUrl: message.senderUser.avatarFileId
        ? `/api/v1/files/${message.senderUser.avatarFileId}`
        : (message.senderUser.avatarUrl ?? null),
      isSender: true,
      messageType: message.messageType,
      content: message.content,
      flexPayload: (message.flexPayload as Record<string, unknown> | null) ?? null,
      attachmentUrl,
      createdAt: message.createdAt.toISOString(),
    }
  }

  /**
   * Kiểm tra học viên có đang sở hữu gói PT active (includesPt = true và còn hạn) hay không.
   */
  async hasActivePtSubscription(memberId: bigint): Promise<boolean> {
    const activeSubscription = await this.prisma.subscription.findFirst({
      where: {
        memberId,
        status: 'active',
        deletedAt: null,
        endDate: { gte: todayVN() },
      },
      include: { package: true },
      orderBy: { endDate: 'desc' },
    })

    return Boolean(activeSubscription?.package?.includesPt)
  }

  /**
   * Ghi tin nhắn Flex vào hội thoại 1-1 của cặp (memberId, primaryTrainerId).
   * Quy tắc siết chặt (Q1): chỉ ghi khi khớp primaryTrainerId VÀ học viên có gói PT active.
   * Không bao giờ tạo hội thoại giả hoặc kích hoạt lại hội thoại archived với PT cũ.
   */
  async createFlexMessageForPrimaryPair(params: {
    memberId: bigint
    trainerStaffId: bigint
    senderUserId: bigint
    flexMessage: LineFlexMessage
    throwOnIneligible?: boolean
  }): Promise<ChatMessageResponseDto | null> {
    const { memberId, trainerStaffId, senderUserId, flexMessage, throwOnIneligible = false } =
      params

    const member = await this.prisma.member.findFirst({
      where: { memberId, deletedAt: null },
      select: { memberId: true, userId: true, primaryTrainerId: true },
    })

    if (!member) {
      if (throwOnIneligible) {
        throw new NotFoundException({
          success: false,
          code: 'NOT_FOUND',
          message: 'Hội viên không tồn tại',
        })
      }
      return null
    }

    if (!member.primaryTrainerId || member.primaryTrainerId !== trainerStaffId) {
      if (throwOnIneligible) {
        throw new ForbiddenException({
          success: false,
          code: 'TRAINER_NOT_ASSIGNED',
          message: 'Học viên không thuộc phạm vi PT phụ trách chính của bạn',
        })
      }
      return null
    }

    const hasActivePt = await this.hasActivePtSubscription(memberId)
    if (!hasActivePt) {
      if (throwOnIneligible) {
        throw new BadRequestException({
          success: false,
          code: 'NO_ACTIVE_PT_SUBSCRIPTION',
          message: 'Học viên hiện không có gói tập kèm PT đang hoạt động',
        })
      }
      return null
    }

    const conversation = await this.getOrCreateActiveConversation(memberId, trainerStaffId)
    const isMemberSender = member.userId === senderUserId
    const now = new Date()
    const preview = (flexMessage.altText || '[Thẻ thông báo]').slice(0, 500)

    const [message] = await this.prisma.$transaction([
      this.prisma.chatMessage.create({
        data: {
          conversationId: conversation.conversationId,
          senderUserId,
          messageType: MessageType.flex,
          content: preview,
          flexPayload: flexMessage as unknown as Prisma.InputJsonValue,
          createdAt: now,
        },
        include: {
          senderUser: {
            select: {
              userId: true,
              fullName: true,
              avatarFileId: true,
              avatarUrl: true,
            },
          },
        },
      }),
      this.prisma.chatConversation.update({
        where: { conversationId: conversation.conversationId },
        data: {
          lastMessageContent: preview,
          lastMessageAt: now,
          ...(isMemberSender ? { memberLastReadAt: now } : { trainerLastReadAt: now }),
        },
      }),
    ])

    return {
      messageId: message.messageId.toString(),
      conversationId: message.conversationId.toString(),
      senderUserId: message.senderUserId.toString(),
      senderName: message.senderUser.fullName,
      senderAvatarUrl: message.senderUser.avatarFileId
        ? `/api/v1/files/${message.senderUser.avatarFileId}`
        : (message.senderUser.avatarUrl ?? null),
      isSender: true,
      messageType: message.messageType,
      content: message.content,
      flexPayload: (message.flexPayload as Record<string, unknown> | null) ?? null,
      attachmentUrl: null,
      createdAt: message.createdAt.toISOString(),
    }
  }

  private async cleanupAttachmentFile(attachmentFileId: bigint | null): Promise<void> {
    if (!attachmentFileId) return
    try {
      const fileRecord = await this.prisma.file.findUnique({
        where: { fileId: attachmentFileId },
      })
      if (fileRecord) {
        await this.prisma.file.delete({
          where: { fileId: attachmentFileId },
        })
        if (fileRecord.storagePath) {
          const diskPath = join(process.cwd(), fileRecord.storagePath)
          if (fs.existsSync(diskPath)) {
            fs.unlinkSync(diskPath)
          }
        }
      }
    } catch {
      // Log hoặc bỏ qua nếu file đã bị xóa trước đó
    }
  }

  private async syncConversationLastMessage(conversationId: bigint): Promise<void> {
    const latestRemainingMessage = await this.prisma.chatMessage.findFirst({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
    })

    if (latestRemainingMessage) {
      const preview =
        latestRemainingMessage.messageType === MessageType.image
          ? '[Hình ảnh]'
          : latestRemainingMessage.content.slice(0, 500)

      await this.prisma.chatConversation.update({
        where: { conversationId },
        data: {
          lastMessageContent: preview,
          lastMessageAt: latestRemainingMessage.createdAt,
        },
      })
    } else {
      await this.prisma.chatConversation.update({
        where: { conversationId },
        data: {
          lastMessageContent: null,
          lastMessageAt: null,
        },
      })
    }
  }

  /**
   * Thu hồi tin nhắn (Hard delete) - chỉ người gửi mới có quyền.
   */
  async deleteMessage(messageId: bigint, senderUserId: bigint) {
    const message = await this.prisma.chatMessage.findUnique({
      where: { messageId },
    })

    if (!message) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Tin nhắn không tồn tại',
      })
    }

    if (message.senderUserId !== senderUserId) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Chỉ người gửi mới có quyền thu hồi tin nhắn này',
      })
    }

    if (message.messageType === MessageType.flex) {
      throw new BadRequestException({
        success: false,
        code: 'FLEX_MESSAGE_IMMUTABLE',
        message: 'Không thể thu hồi tin nhắn thẻ thông báo hệ thống hoặc tư vấn',
      })
    }

    await this.prisma.chatMessage.delete({
      where: { messageId },
    })

    await this.cleanupAttachmentFile(message.attachmentFileId)
    await this.syncConversationLastMessage(message.conversationId)

    return {
      messageId: messageId.toString(),
      conversationId: message.conversationId.toString(),
    }
  }

  /**
   * Đánh dấu đã đọc toàn bộ tin nhắn trong cuộc trò chuyện.
   */
  async markAsRead(conversationId: bigint, userId: bigint) {
    const conversation = await this.prisma.chatConversation.findUnique({
      where: { conversationId },
      include: {
        member: true,
        trainer: true,
      },
    })

    if (!conversation) {
      throw new NotFoundException({
        success: false,
        code: 'NOT_FOUND',
        message: 'Cuộc trò chuyện không tồn tại',
      })
    }

    const isMember = conversation.member.userId === userId
    const isTrainer = conversation.trainer.userId === userId

    if (!isMember && !isTrainer) {
      throw new ForbiddenException({
        success: false,
        code: 'FORBIDDEN',
        message: 'Bạn không có quyền truy cập cuộc trò chuyện này',
      })
    }

    const now = new Date()

    await this.prisma.chatConversation.update({
      where: { conversationId },
      data: isMember ? { memberLastReadAt: now } : { trainerLastReadAt: now },
    })

    return {
      conversationId: conversationId.toString(),
      readAt: now.toISOString(),
    }
  }

  /**
   * Upload file hình ảnh, tạo bản ghi File (chat_attachment) và tạo ChatMessage dạng image.
   */
  async uploadAttachmentAndCreateMessage(
    conversationId: bigint,
    userId: bigint,
    file: ChatUploadedFile
  ): Promise<ChatMessageResponseDto> {
    if (!file) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_FILE',
        message: 'Tệp đính kèm không hợp lệ hoặc bị thiếu',
      })
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_FILE_TYPE',
        message: 'Định dạng tệp không được hỗ trợ. Chỉ chấp nhận JPG, PNG, WEBP, GIF',
      })
    }

    const maxSizeBytes = 5 * 1024 * 1024 // 5MB
    if (file.size <= 0 || file.size > maxSizeBytes) {
      throw new BadRequestException({
        success: false,
        code: 'INVALID_FILE_SIZE',
        message: 'Kích thước tệp không hợp lệ (tối đa 5MB và không được rỗng)',
      })
    }

    const storagePath = `uploads/chat/${file.filename}`
    const publicUrl = `/uploads/chat/${file.filename}`

    // 1. Tạo bản ghi File trong DB
    const createdFile = await this.prisma.file.create({
      data: {
        ownerUserId: userId,
        fileType: 'chat_attachment',
        storagePath,
        publicUrl,
        mimeType: file.mimetype,
        sizeBytes: BigInt(file.size),
      },
    })

    // 2. Tạo tin nhắn chat với attachmentFileId
    return this.createMessage(
      conversationId,
      userId,
      file.originalname,
      MessageType.image,
      createdFile.fileId
    )
  }
}
