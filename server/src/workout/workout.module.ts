import { Module } from '@nestjs/common'
import { ExercisesController } from './exercises/exercises.controller'
import { ExercisesService } from './exercises/exercises.service'
import { ExerciseCatalogController } from './exercises/exercise-catalog.controller'
import { ExerciseCatalogSyncService } from './exercises/exercise-catalog-sync.service'
import { ExerciseDbV2Client } from './exercises/exercise-db-v2.client'
import { ExerciseCatalogScheduler } from './exercises/exercise-catalog.scheduler'
import { WorkoutPlansController } from './workout-plans/workout-plans.controller'
import { WorkoutPlansService } from './workout-plans/workout-plans.service'
import { WorkoutLogsController } from './workout-logs/workout-logs.controller'
import { WorkoutLogsService } from './workout-logs/workout-logs.service'
import { AuditService } from '../common/audit/audit.service'
import { NotificationsModule } from '../notifications/notifications.module'
import { LineMessagingModule } from '../line-messaging/line-messaging.module'
import { ChatModule } from '../chat/chat.module'

@Module({
  imports: [NotificationsModule, LineMessagingModule, ChatModule],
  controllers: [
    ExercisesController,
    ExerciseCatalogController,
    WorkoutPlansController,
    WorkoutLogsController,
  ],
  providers: [
    ExercisesService,
    ExerciseDbV2Client,
    ExerciseCatalogSyncService,
    ExerciseCatalogScheduler,
    WorkoutPlansService,
    WorkoutLogsService,
    AuditService,
  ],
  exports: [WorkoutPlansService],
})
export class WorkoutModule {}
