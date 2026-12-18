import { Transform, Type } from 'class-transformer'
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator'
import { normalizePromoCode } from '../promotion-code.util'

export class PreviewPromotionDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  packageId!: number

  @IsIn(['buy', 'renew', 'counter_register'])
  context!: 'buy' | 'renew' | 'counter_register'

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  memberId?: number

  @Transform(({ value }) => (typeof value === 'string' ? normalizePromoCode(value) : value))
  @IsOptional()
  @IsString()
  @MaxLength(16)
  promoCode?: string

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsOptional()
  @IsString()
  @MaxLength(30)
  referralCode?: string
}
