import { Type } from 'class-transformer'
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator'
import { PromotionSource, PromotionStatus, PromotionType } from '@prisma/client'

export class ListPromotionsDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number
  @IsOptional() @IsEnum(PromotionType) type?: PromotionType
  @IsOptional() @IsEnum(PromotionSource) source?: PromotionSource
  @IsOptional() @IsEnum(PromotionStatus) status?: PromotionStatus
  @IsOptional() @IsString() search?: string
}
