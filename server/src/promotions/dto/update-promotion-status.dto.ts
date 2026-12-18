import { IsEnum } from 'class-validator'
import { PromotionStatus } from '@prisma/client'

export class UpdatePromotionStatusDto {
  @IsEnum(PromotionStatus)
  status!: PromotionStatus
}
