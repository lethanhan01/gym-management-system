import { NewsCategory, NewsStatus } from '@prisma/client'
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator'

export class UpdateNewsDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  title?: string

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(400)
  summary?: string

  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(20000)
  content?: string

  @IsOptional()
  @IsEnum(NewsCategory)
  category?: NewsCategory

  @IsOptional()
  @IsEnum(NewsStatus)
  status?: NewsStatus

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  coverImageUrl?: string | null

  @IsOptional()
  @IsString()
  @MaxLength(30)
  coverFileId?: string | null
}
