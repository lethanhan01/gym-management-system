import { NewsCategory, NewsStatus } from '@prisma/client'
import { Type } from 'class-transformer'
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'

export class ListNewsFeedDto {
  @IsOptional()
  @IsEnum(NewsCategory)
  category?: NewsCategory

  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number
}

export class ListNewsAdminDto extends ListNewsFeedDto {
  @IsOptional()
  @IsEnum(NewsStatus)
  status?: NewsStatus
}
