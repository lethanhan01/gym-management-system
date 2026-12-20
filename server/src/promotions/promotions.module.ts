import { Module } from '@nestjs/common'
import { AuditService } from '../common/audit/audit.service'
import { NotificationsModule } from '../notifications/notifications.module'
import { PromotionsController } from './promotions.controller'
import { PromotionsPricingService } from './promotions-pricing.service'
import { PromotionsService } from './promotions.service'
import { ReferralRewardService } from './referral-reward.service'

@Module({
  imports: [NotificationsModule],
  controllers: [PromotionsController],
  providers: [PromotionsService, PromotionsPricingService, ReferralRewardService, AuditService],
  exports: [PromotionsService, PromotionsPricingService, ReferralRewardService],
})
export class PromotionsModule {}
