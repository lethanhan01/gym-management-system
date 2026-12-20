import { Transform, Type } from 'class-transformer'
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator'

export class SendNutritionConsultationDto {
  @Transform(({ value }) => (value != null ? String(value) : value))
  @IsString()
  @Matches(/^\d+$/, { message: 'memberId phai la so nguyen duong' })
  memberId: string

  @IsIn(['advice', 'plan', 'meal'])
  mode: 'advice' | 'plan' | 'meal'

  @IsOptional()
  @IsIn(['vi', 'ja'])
  locale?: 'vi' | 'ja'

  // Fields cho mode === 'advice'
  @IsOptional()
  @IsString()
  @MaxLength(120)
  topic?: string

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  advice?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000)
  targetCalories?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  targetProteinG?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2000)
  targetCarbsG?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(500)
  targetFatG?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000)
  targetWaterMl?: number

  // Fields cho mode === 'plan'
  @IsOptional()
  @Transform(({ value }) => (value != null ? String(value) : value))
  @IsString()
  @Matches(/^\d+$/, { message: 'planId phai la so nguyen duong' })
  planId?: string

  @IsOptional()
  @IsBoolean()
  assignPlanToMember?: boolean

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'startDate phai co dinh dang YYYY-MM-DD' })
  startDate?: string

  // Fields cho mode === 'meal'
  @IsOptional()
  @Transform(({ value }) => (value != null ? String(value) : value))
  @IsString()
  @Matches(/^\d+$/, { message: 'mealId phai la so nguyen duong' })
  mealId?: string

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string
}
