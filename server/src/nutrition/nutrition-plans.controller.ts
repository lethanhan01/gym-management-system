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
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { AuthenticatedUser } from '../auth/types/jwt-payload.interface'
import { DatabaseRetryable } from '../common/decorators/database-retryable.decorator'
import { RequirePermission } from '../common/decorators/require-permission.decorator'
import { PermissionsGuard } from '../common/guards/permissions.guard'
import { AssignNutritionPlanDto } from './dto/assign-nutrition-plan.dto'
import { CreateNutritionPlanDto } from './dto/create-nutrition-plan.dto'
import { SendNutritionConsultationDto } from './dto/send-nutrition-consultation.dto'
import { UpdateNutritionPlanDto } from './dto/update-nutrition-plan.dto'
import {
  CreateNutritionMealDto,
  UpdateNutritionMealDto,
} from './dto/upsert-nutrition-meal.dto'
import { NutritionPlansService } from './nutrition-plans.service'

@ApiTags('Nutrition Plans')
@ApiBearerAuth()
@Controller('nutrition-plans')
@DatabaseRetryable()
@UseGuards(PermissionsGuard)
export class NutritionPlansController {
  constructor(private readonly nutritionPlans: NutritionPlansService) {}

  @Get()
  @RequirePermission('nutrition_plan.read')
  @ApiOperation({ summary: 'Danh sách giáo án dinh dưỡng' })
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.nutritionPlans.findAll(user)
    return { success: true, data }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('nutrition_plan.create')
  @ApiOperation({ summary: 'Tạo giáo án dinh dưỡng mới (draft)' })
  async create(
    @Body() dto: CreateNutritionPlanDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.create(dto, user)
    return { success: true, data }
  }

  // Khai báo các route tĩnh / prefix TRƯỚC route :id để tránh xung đột ParseIntPipe
  @Get('members/:memberId/assignments')
  @RequirePermission('nutrition_plan.read')
  @ApiOperation({ summary: 'Danh sách giáo án dinh dưỡng đã gán cho hội viên' })
  async listMemberAssignments(
    @Param('memberId', ParseIntPipe) memberId: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.listMemberAssignments(BigInt(memberId), user)
    return { success: true, data }
  }

  @Post('members/:memberId/assign')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Gán giáo án dinh dưỡng cho hội viên' })
  async assignPlan(
    @Param('memberId', ParseIntPipe) memberId: number,
    @Body() dto: AssignNutritionPlanDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.assignPlan(BigInt(memberId), dto, user)
    return { success: true, data }
  }

  @Delete('assignments/:assignmentId')
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Gỡ gán giáo án dinh dưỡng khỏi hội viên' })
  async unassignMember(
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    await this.nutritionPlans.unassignMember(BigInt(assignmentId), user)
    return { success: true }
  }

  @Post('consultations')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Gửi tư vấn hoặc chia sẻ giáo án dinh dưỡng vào Chat + LINE' })
  async sendConsultation(
    @Body() dto: SendNutritionConsultationDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.sendConsultation(dto, user)
    return { success: true, data }
  }

  @Get(':id')
  @RequirePermission('nutrition_plan.read')
  @ApiOperation({ summary: 'Chi tiết giáo án dinh dưỡng' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.findOne(BigInt(id), user)
    return { success: true, data }
  }

  @Patch(':id')
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Cập nhật thông tin hoặc trạng thái giáo án dinh dưỡng' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNutritionPlanDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.update(BigInt(id), dto, user)
    return { success: true, data }
  }

  @Post(':id/duplicate')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('nutrition_plan.create')
  @ApiOperation({ summary: 'Nhân bản giáo án dinh dưỡng sang bản nháp mới' })
  async duplicate(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.duplicate(BigInt(id), user)
    return { success: true, data }
  }

  @Delete(':id')
  @RequirePermission('nutrition_plan.delete')
  @ApiOperation({ summary: 'Xóa mềm giáo án dinh dưỡng' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    await this.nutritionPlans.softDelete(BigInt(id), user)
    return { success: true }
  }

  @Post(':id/meals')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Thêm bữa ăn vào giáo án dinh dưỡng (draft)' })
  async addMeal(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateNutritionMealDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.addMeal(BigInt(id), dto, user)
    return { success: true, data }
  }

  @Patch(':id/meals/:mealId')
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Cập nhật bữa ăn trong giáo án dinh dưỡng (draft)' })
  async updateMeal(
    @Param('id', ParseIntPipe) id: number,
    @Param('mealId', ParseIntPipe) mealId: number,
    @Body() dto: UpdateNutritionMealDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    const data = await this.nutritionPlans.updateMeal(BigInt(id), BigInt(mealId), dto, user)
    return { success: true, data }
  }

  @Delete(':id/meals/:mealId')
  @RequirePermission('nutrition_plan.update')
  @ApiOperation({ summary: 'Xóa bữa ăn khỏi giáo án dinh dưỡng (draft)' })
  async deleteMeal(
    @Param('id', ParseIntPipe) id: number,
    @Param('mealId', ParseIntPipe) mealId: number,
    @CurrentUser() user: AuthenticatedUser
  ) {
    await this.nutritionPlans.deleteMeal(BigInt(id), BigInt(mealId), user)
    return { success: true }
  }
}
