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
  ValidateIf,
} from 'class-validator'
import { PromotionDiscountType, PromotionStatus, PromotionType } from '@prisma/client'
import { normalizeText } from '../../common/normalization'
import { normalizePromoCode } from '../promotion-code.util'

export class UpdatePromotionDto {
  @Transform(({ value }) => (value === undefined ? undefined : normalizeText(String(value))))
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string

  @Transform(({ value }) => (value === undefined ? undefined : value === null ? null : normalizeText(String(value))))
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsString()
  @MaxLength(500)
  description?: string | null

  @IsOptional()
  @IsEnum(PromotionType)
  type?: PromotionType

  @Transform(({ value }) => (typeof value === 'string' ? normalizePromoCode(value) : value))
  @IsOptional()
  @IsString()
  @MaxLength(16)
  code?: string

  @IsOptional()
  @IsEnum(PromotionDiscountType)
  discountType?: PromotionDiscountType

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  discountValue?: number

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsDateString()
  startsAt?: string | null

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsDateString()
  endsAt?: string | null

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxUses?: number | null

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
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
