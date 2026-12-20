import { IsBoolean } from 'class-validator'

export class UpdateNewsPinDto {
  @IsBoolean()
  isPinned!: boolean
}
