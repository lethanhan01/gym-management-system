import { Module } from '@nestjs/common'
import { PackagesController } from './packages/packages.controller'
import { PackagesService } from './packages/packages.service'
import { SubscriptionsController } from './subscriptions/subscriptions.controller'
import { SubscriptionsService } from './subscriptions/subscriptions.service'
import { SubscriptionScheduleService } from './schedule/subscription-schedule.service'
import { AuditService } from '../common/audit/audit.service'
import { NotificationsModule } from '../notifications/notifications.module'
import { LineMessagingModule } from '../line-messaging/line-messaging.module'
import { PromotionsModule } from '../promotions/promotions.module'
import { ChatModule } from '../chat/chat.module'
import { WorkoutModule } from '../workout/workout.module'

@Module({
  imports: [NotificationsModule, LineMessagingModule, PromotionsModule, ChatModule, WorkoutModule],
  controllers: [PackagesController, SubscriptionsController],
  providers: [PackagesService, SubscriptionsService, SubscriptionScheduleService, AuditService],
  exports: [PackagesService, SubscriptionsService],
})
export class MembershipModule {}
