import {
  NutritionGoalType,
  NutritionPlanStatus,
  NutritionScheduleMode,
} from '@prisma/client'
import { Type } from 'class-transformer'
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator'

export class UpdateNutritionPlanDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(2000)
  description?: string | null

  @IsOptional()
  @IsEnum(NutritionGoalType)
  goalType?: NutritionGoalType

  @IsOptional()
  @IsEnum(NutritionScheduleMode)
  scheduleMode?: NutritionScheduleMode

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000)
  targetCalories?: number | null

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  targetProteinG?: number | null

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2000)
  targetCarbsG?: number | null

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(500)
  targetFatG?: number | null

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000)
  targetWaterMl?: number | null

  @IsOptional()
  @IsEnum(NutritionPlanStatus)
  status?: NutritionPlanStatus
}
