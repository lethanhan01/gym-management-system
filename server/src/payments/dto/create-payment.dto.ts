import { Transform, Type } from 'class-transformer'
import { IsEnum, IsNumber, IsOptional, IsPositive, IsString, Length, Min } from 'class-validator'
import { PaymentMethod, PaymentStatus } from '@prisma/client'

export class CreatePaymentDto {
  @Type(() => Number) @IsPositive() memberId!: number
  @Type(() => Number) @IsPositive() subscriptionId!: number

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount?: number

  @IsEnum(PaymentMethod) method!: PaymentMethod
  @IsOptional() @IsString() transactionReference?: string
  @IsOptional() @IsEnum(PaymentStatus) status?: PaymentStatus

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() || undefined : value
  )
  @IsOptional()
  @IsString()
  @Length(1, 16)
  promoCode?: string
}
