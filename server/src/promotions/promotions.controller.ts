import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { DatabaseRetryable } from '../common/decorators/database-retryable.decorator'
import { RequirePermission } from '../common/decorators/require-permission.decorator'
import { PermissionsGuard } from '../common/guards/permissions.guard'
import { CreatePromotionDto } from './dto/create-promotion.dto'
import { ListPromotionsDto } from './dto/list-promotions.dto'
import { PreviewPromotionDto } from './dto/preview-promotion.dto'
import { UpdatePromotionStatusDto } from './dto/update-promotion-status.dto'
import { UpdatePromotionDto } from './dto/update-promotion.dto'
import { PromotionsService } from './promotions.service'

@Controller('promotions')
@UseGuards(PermissionsGuard)
export class PromotionsController {
  constructor(private readonly promotions: PromotionsService) {}

  @Get('my')
  @DatabaseRetryable()
  @RequirePermission('promotion.read')
  async myPromotions(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.promotions.getMyPromotions(user)
    return { success: true, ...result }
  }

  @Post('preview')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('promotion.read')
  async preview(@Body() dto: PreviewPromotionDto, @CurrentUser() user: AuthenticatedUser) {
    const result = await this.promotions.preview(dto, user)
    return { success: true, ...result }
  }

  @Get()
  @DatabaseRetryable()
  @RequirePermission('promotion.manage')
  async list(@Query() query: ListPromotionsDto) {
    const result = await this.promotions.list(query)
    return { success: true, ...result }
  }

  @Get(':id')
  @DatabaseRetryable()
  @RequirePermission('promotion.manage')
  async detail(@Param('id', ParseIntPipe) id: number) {
    const result = await this.promotions.getById(BigInt(id))
    return { success: true, ...result }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('promotion.manage')
  async create(@Body() dto: CreatePromotionDto, @CurrentUser() user: AuthenticatedUser) {
    const result = await this.promotions.create(dto, user.userId)
    return { success: true, ...result }
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('promotion.manage')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePromotionDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const result = await this.promotions.update(BigInt(id), dto, user.userId)
    return { success: true, ...result }
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('promotion.manage')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePromotionStatusDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const result = await this.promotions.updateStatus(BigInt(id), dto.status, user.userId)
    return { success: true, ...result }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('promotion.manage')
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    await this.promotions.remove(BigInt(id), user.userId)
  }
}
