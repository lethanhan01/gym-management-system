import { NewsStatus } from '@prisma/client'
import { IsEnum } from 'class-validator'

export class UpdateNewsStatusDto {
  @IsEnum(NewsStatus)
  status!: NewsStatus
}
