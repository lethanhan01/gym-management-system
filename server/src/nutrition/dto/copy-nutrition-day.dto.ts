import { Type } from 'class-transformer'
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, Max, Min } from 'class-validator'

export class CopyNutritionDayDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(6)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  targetDays: number[]
}
