import { NewsCategory, NewsStatus } from '@prisma/client'
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator'

export class CreateNewsDto {
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  title!: string

  @IsString()
  @MinLength(10)
  @MaxLength(400)
  summary!: string

  @IsString()
  @MinLength(20)
  @MaxLength(20000)
  content!: string

  @IsEnum(NewsCategory)
  category!: NewsCategory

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
