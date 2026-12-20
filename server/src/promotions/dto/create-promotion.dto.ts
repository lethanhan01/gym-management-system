import { Transform, Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'
import { PromotionDiscountType, PromotionStatus, PromotionType } from '@prisma/client'
import { normalizeText } from '../../common/normalization'
import { normalizePromoCode } from '../promotion-code.util'

export class CreatePromotionDto {
  @Transform(({ value }) => normalizeText(String(value)))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string

  @Transform(({ value }) => (value === undefined || value === null ? undefined : normalizeText(String(value))))
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string

  @IsEnum(PromotionType)
  type!: PromotionType

  @Transform(({ value }) => (typeof value === 'string' ? normalizePromoCode(value) : value))
  @IsOptional()
  @IsString()
  @MaxLength(16)
  code?: string

  @IsOptional()
  @IsBoolean()
  autoGenerateCode?: boolean

  @IsOptional()
  @IsEnum(PromotionDiscountType)
  discountType?: PromotionDiscountType

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  discountValue?: number

  @IsOptional()
  @IsDateString()
  startsAt?: string

  @IsOptional()
  @IsDateString()
  endsAt?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxUses?: number | null

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  assignedMemberId?: number | null

  @IsOptional()
  @IsBoolean()
  applyToAllPackages?: boolean

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  packageIds?: number[]

  @IsOptional()
  @IsEnum(PromotionStatus)
  status?: PromotionStatus
}
