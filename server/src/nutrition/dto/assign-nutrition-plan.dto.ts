import { Transform } from 'class-transformer'
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator'

export class AssignNutritionPlanDto {
  @Transform(({ value }) => (value != null ? String(value) : value))
  @IsString()
  @Matches(/^\d+$/, { message: 'planId phai la so nguyen duong' })
  planId: string

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'startDate phai co dinh dang YYYY-MM-DD' })
  startDate: string

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string
}
