import { Module } from '@nestjs/common'
import { PaymentsController, PaymentAccountsController } from './payments.controller'
import { PaymentsService } from './payments.service'
import { AuditService } from '../common/audit/audit.service'
import { NotificationsModule } from '../notifications/notifications.module'
import { LineMessagingModule } from '../line-messaging/line-messaging.module'
import { PromotionsModule } from '../promotions/promotions.module'
import { ChatModule } from '../chat/chat.module'
import { WorkoutModule } from '../workout/workout.module'

@Module({
  imports: [NotificationsModule, LineMessagingModule, PromotionsModule, ChatModule, WorkoutModule],
  controllers: [PaymentsController, PaymentAccountsController],
  providers: [PaymentsService, AuditService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
