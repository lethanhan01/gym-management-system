import { Module } from '@nestjs/common'
import { AuditService } from '../common/audit/audit.service'
import { LineMessagingModule } from '../line-messaging/line-messaging.module'
import { NotificationsModule } from '../notifications/notifications.module'
import { NewsController } from './news.controller'
import { NewsService } from './news.service'

@Module({
  imports: [NotificationsModule, LineMessagingModule],
  controllers: [NewsController],
  providers: [NewsService, AuditService],
  exports: [NewsService],
})
export class NewsModule {}
