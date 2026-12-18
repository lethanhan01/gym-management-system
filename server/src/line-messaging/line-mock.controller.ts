import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
} from '@nestjs/common'
import { Public } from '../auth/decorators/public.decorator'
import { LineMessagingService, LineMockSample } from './line-messaging.service'

@Controller('dev/line-mock')
export class LineMockController {
  constructor(private readonly lineMessaging: LineMessagingService) {}

  @Public()
  @Get('messages')
  messages() {
    this.assertMockEnabled()
    return { success: true, data: { messages: this.lineMessaging.getMockMessages() } }
  }

  @Public()
  @Delete('messages')
  @HttpCode(HttpStatus.OK)
  clearMessages() {
    this.assertMockEnabled()
    this.lineMessaging.clearMockMessages()
    return { success: true }
  }

  @Public()
  @Post('events')
  @HttpCode(HttpStatus.OK)
  async event(@Body() body: { type?: unknown }) {
    this.assertMockEnabled()
    if (body.type !== 'follow' && body.type !== 'unfollow') {
      throw new NotFoundException('LINE Mock event không được hỗ trợ')
    }
    const result = await this.lineMessaging.simulateMockEvent(body.type)
    return { success: true, ...result }
  }

  @Public()
  @Post('samples')
  @HttpCode(HttpStatus.OK)
  sample(@Body() body: { type?: unknown; locale?: unknown }) {
    this.assertMockEnabled()
    const allowedTypes: LineMockSample[] = [
      'flex',
      'rich-menu',
      'pt-booking-created',
      'pt-booking-updated',
      'pt-booking-cancelled',
      'pt-session-cancelled',
      'pt-reminder-30m',
      'pt-session-starting',
      'pt-training-completed',
      'attendance-checkin',
      'subscription-expiring',
      'payment-success',
      'feedback-responded',
      'nutrition-meal-reminder',
      'news-published',
      'welcome',
      'help',
    ]
    if (!allowedTypes.includes(body.type as LineMockSample)) {
      throw new NotFoundException('LINE Mock sample không được hỗ trợ')
    }
    const locale = body.locale === 'ja' ? 'ja' : 'vi'
    this.lineMessaging.createMockSample(body.type as LineMockSample, locale)
    return { success: true }
  }

  private assertMockEnabled() {
    if (!this.lineMessaging.isMockEnabled()) {
      throw new NotFoundException('LINE Mock không khả dụng')
    }
  }
}
