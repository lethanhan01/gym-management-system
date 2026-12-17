import { Module } from '@nestjs/common'
import { ChatModule } from '../chat/chat.module'
import { AuditService } from '../common/audit/audit.service'
import { LineMessagingModule } from '../line-messaging/line-messaging.module'
import { NotificationsModule } from '../notifications/notifications.module'
import { PrismaModule } from '../prisma/prisma.module'
import { NutritionMealReminderScheduler } from './nutrition-meal-reminder.scheduler'
import { NutritionPlansController } from './nutrition-plans.controller'
import { NutritionPlansService } from './nutrition-plans.service'

@Module({
  imports: [PrismaModule, NotificationsModule, LineMessagingModule, ChatModule],
  controllers: [NutritionPlansController],
  providers: [NutritionPlansService, NutritionMealReminderScheduler, AuditService],
  exports: [NutritionPlansService],
})
export class NutritionModule {}
