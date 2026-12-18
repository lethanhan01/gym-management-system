import { Transform } from 'class-transformer'
import { IsEnum, IsOptional, IsString, Length } from 'class-validator'
import { PaymentMethod } from '@prisma/client'

export class RenewSubscriptionDto {
  @IsEnum(PaymentMethod)
  method!: PaymentMethod

  @IsOptional()
  @IsString()
  transactionReference?: string

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() || undefined : value
  )
  @IsOptional()
  @IsString()
  @Length(1, 16)
  promoCode?: string
}
