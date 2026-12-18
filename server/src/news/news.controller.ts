import {
  BadRequestException,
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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import { randomBytes } from 'node:crypto'
import * as fs from 'node:fs'
import { extname, join } from 'node:path'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { DatabaseRetryable } from '../common/decorators/database-retryable.decorator'
import { RequirePermission } from '../common/decorators/require-permission.decorator'
import { PermissionsGuard } from '../common/guards/permissions.guard'
import { CreateNewsDto } from './dto/create-news.dto'
import { ListNewsAdminDto, ListNewsFeedDto } from './dto/list-news.dto'
import { UpdateNewsPinDto } from './dto/update-news-pin.dto'
import { UpdateNewsStatusDto } from './dto/update-news-status.dto'
import { UpdateNewsDto } from './dto/update-news.dto'
import { NewsService } from './news.service'

const MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024

@Controller('news')
@UseGuards(PermissionsGuard)
export class NewsController {
  constructor(private readonly news: NewsService) {}

  @Get('feed')
  @DatabaseRetryable()
  @RequirePermission('news.read')
  async listFeed(@Query() query: ListNewsFeedDto) {
    const result = await this.news.listFeed(query)
    return { success: true, ...result }
  }

  @Get('feed/:id')
  @DatabaseRetryable()
  @RequirePermission('news.read')
  async feedDetail(@Param('id', ParseIntPipe) id: number) {
    const result = await this.news.getFeedById(BigInt(id))
    return { success: true, ...result }
  }

  @Post('upload-cover')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('news.manage')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'news')
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true })
          }
          cb(null, dir)
        },
        filename: (_req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${randomBytes(8).toString('hex')}`
          const ext = extname(file.originalname).toLowerCase() || '.jpg'
          cb(null, `news-cover-${uniqueSuffix}${ext}`)
        },
      }),
      limits: { fileSize: MAX_COVER_SIZE_BYTES },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/i)) {
          return cb(
            new BadRequestException({
              success: false,
              code: 'INVALID_FILE_TYPE',
              message: 'Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPG, PNG, WebP',
            }),
            false
          )
        }
        cb(null, true)
      },
    })
  )
  async uploadCover(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser
  ) {
    if (!file) {
      throw new BadRequestException({
        success: false,
        code: 'NEWS_COVER_REQUIRED',
        message: 'Vui lòng chọn tệp ảnh bìa',
      })
    }
    const result = await this.news.saveUploadedCover(file, user.userId)
    return { success: true, ...result }
  }

  @Get()
  @DatabaseRetryable()
  @RequirePermission('news.manage')
  async listAdmin(@Query() query: ListNewsAdminDto) {
    const result = await this.news.listAdmin(query)
    return { success: true, ...result }
  }

  @Get(':id')
  @DatabaseRetryable()
  @RequirePermission('news.manage')
  async detail(@Param('id', ParseIntPipe) id: number) {
    const result = await this.news.getAdminById(BigInt(id))
    return { success: true, ...result }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('news.manage')
  async create(@Body() dto: CreateNewsDto, @CurrentUser() user: AuthenticatedUser) {
    const result = await this.news.create(dto, user.userId)
    return { success: true, ...result }
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('news.manage')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNewsDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const result = await this.news.update(BigInt(id), dto, user.userId)
    return { success: true, ...result }
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('news.manage')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNewsStatusDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const result = await this.news.updateStatus(BigInt(id), dto.status, user.userId)
    return { success: true, ...result }
  }

  @Patch(':id/pin')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('news.manage')
  async updatePin(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNewsPinDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const result = await this.news.updatePin(BigInt(id), dto.isPinned, user.userId)
    return { success: true, ...result }
  }

  @Post(':id/notify-line')
  @HttpCode(HttpStatus.OK)
  @RequirePermission('news.manage')
  async notifyLine(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const result = await this.news.resendLineNotification(BigInt(id), user.userId)
    return { success: true, ...result }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('news.manage')
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    await this.news.remove(BigInt(id), user.userId)
  }
}
