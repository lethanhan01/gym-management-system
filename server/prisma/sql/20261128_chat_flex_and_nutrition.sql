-- ============================================================================
-- RoGym Migration: Chat Flex Messages + Nutrition Plans & RBAC (PostgreSQL VPS)
-- Idempotent: có thể chạy lại an toàn.
-- Lưu ý: ALTER TYPE ... ADD VALUE đặt NGOÀI block BEGIN/COMMIT theo chuẩn PG.
-- ============================================================================

-- 1. Mở rộng enum chat_message_type thêm giá trị 'flex'
ALTER TYPE "public"."chat_message_type" ADD VALUE IF NOT EXISTS 'flex';

BEGIN;

-- 2. Mở rộng bảng chat_messages thêm cột flex_payload (JSONB)
ALTER TABLE "public"."chat_messages"
  ADD COLUMN IF NOT EXISTS "flex_payload" JSONB;

-- 3. Tạo các Enum cho module Nutrition (idempotent)
DO $$
BEGIN
  CREATE TYPE "public"."nutrition_goal_type" AS ENUM (
    'fat_loss',
    'muscle_gain',
    'maintenance',
    'athletic',
    'custom'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "public"."nutrition_schedule_mode" AS ENUM (
    'daily',
    'weekly'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "public"."nutrition_plan_status" AS ENUM (
    'draft',
    'active',
    'archived'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "public"."nutrition_meal_type" AS ENUM (
    'breakfast',
    'lunch',
    'dinner',
    'snack',
    'pre_workout',
    'post_workout'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "public"."nutrition_assignment_status" AS ENUM (
    'active',
    'completed',
    'replaced'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 4. Tạo bảng nutrition_plans (creator_staff_id nullable giống workout_plans để owner không có staff profile vẫn tạo được)
CREATE TABLE IF NOT EXISTS "public"."nutrition_plans" (
  "plan_id" BIGSERIAL NOT NULL,
  "creator_staff_id" BIGINT,
  "name" VARCHAR(120) NOT NULL,
  "description" TEXT,
  "goal_type" "public"."nutrition_goal_type" NOT NULL DEFAULT 'maintenance',
  "schedule_mode" "public"."nutrition_schedule_mode" NOT NULL DEFAULT 'daily',
  "target_calories" INTEGER,
  "target_protein_g" INTEGER,
  "target_carbs_g" INTEGER,
  "target_fat_g" INTEGER,
  "target_water_ml" INTEGER,
  "status" "public"."nutrition_plan_status" NOT NULL DEFAULT 'draft',
  "deleted_at" TIMESTAMP(6),
  "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "nutrition_plans_pkey" PRIMARY KEY ("plan_id"),
  CONSTRAINT "nutrition_plans_creator_staff_id_fkey"
    FOREIGN KEY ("creator_staff_id") REFERENCES "public"."staff"("staff_id")
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "nutrition_plans_creator_staff_id_status_idx"
  ON "public"."nutrition_plans"("creator_staff_id", "status");

-- 5. Tạo bảng nutrition_plan_meals
CREATE TABLE IF NOT EXISTS "public"."nutrition_plan_meals" (
  "meal_id" BIGSERIAL NOT NULL,
  "plan_id" BIGINT NOT NULL,
  "day_of_week" INTEGER,
  "meal_type" "public"."nutrition_meal_type" NOT NULL,
  "order_index" INTEGER NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "portion" VARCHAR(120),
  "calories" INTEGER,
  "protein_g" INTEGER,
  "carbs_g" INTEGER,
  "fat_g" INTEGER,
  "notes" TEXT,
  "deleted_at" TIMESTAMP(6),

  CONSTRAINT "nutrition_plan_meals_pkey" PRIMARY KEY ("meal_id"),
  CONSTRAINT "nutrition_plan_meals_plan_id_fkey"
    FOREIGN KEY ("plan_id") REFERENCES "public"."nutrition_plans"("plan_id")
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "nutrition_plan_meals_day_of_week_check"
    CHECK ("day_of_week" IS NULL OR ("day_of_week" >= 1 AND "day_of_week" <= 7))
);

CREATE INDEX IF NOT EXISTS "nutrition_plan_meals_plan_id_day_of_week_order_index_idx"
  ON "public"."nutrition_plan_meals"("plan_id", "day_of_week", "order_index");

-- 6. Tạo bảng member_nutrition_plans
CREATE TABLE IF NOT EXISTS "public"."member_nutrition_plans" (
  "assignment_id" BIGSERIAL NOT NULL,
  "member_id" BIGINT NOT NULL,
  "plan_id" BIGINT NOT NULL,
  "assigned_by_staff_id" BIGINT,
  "start_date" DATE NOT NULL,
  "status" "public"."nutrition_assignment_status" NOT NULL DEFAULT 'active',
  "ended_at" TIMESTAMP(6),
  "notes" TEXT,
  "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "member_nutrition_plans_pkey" PRIMARY KEY ("assignment_id"),
  CONSTRAINT "member_nutrition_plans_member_id_fkey"
    FOREIGN KEY ("member_id") REFERENCES "public"."members"("member_id")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "member_nutrition_plans_plan_id_fkey"
    FOREIGN KEY ("plan_id") REFERENCES "public"."nutrition_plans"("plan_id")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "member_nutrition_plans_assigned_by_staff_id_fkey"
    FOREIGN KEY ("assigned_by_staff_id") REFERENCES "public"."staff"("staff_id")
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "member_nutrition_plans_member_id_status_idx"
  ON "public"."member_nutrition_plans"("member_id", "status");

CREATE INDEX IF NOT EXISTS "member_nutrition_plans_plan_id_idx"
  ON "public"."member_nutrition_plans"("plan_id");

CREATE INDEX IF NOT EXISTS "member_nutrition_plans_assigned_by_staff_id_idx"
  ON "public"."member_nutrition_plans"("assigned_by_staff_id");

-- 7. Seed 4 quyền RBAC cho Giáo án dinh dưỡng (khớp system-rbac-catalog.ts)
INSERT INTO "public"."permissions" ("code", "name", "description")
VALUES
  ('nutrition_plan.read',   'Xem giáo án dinh dưỡng',          'Xem danh sách và chi tiết giáo án dinh dưỡng'),
  ('nutrition_plan.create', 'Tạo giáo án dinh dưỡng',          'Tạo và nhân bản giáo án dinh dưỡng'),
  ('nutrition_plan.update', 'Cập nhật giáo án dinh dưỡng',     'Chỉnh sửa, gán giáo án dinh dưỡng và gửi tư vấn dinh dưỡng'),
  ('nutrition_plan.delete', 'Xóa giáo án dinh dưỡng',          'Xóa giáo án dinh dưỡng')
ON CONFLICT ("code") DO UPDATE
SET
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description";

-- 8. Gán quyền vào các nhóm hệ thống (owner, staff, trainer, member)
INSERT INTO "public"."group_permissions" ("group_id", "permission_id")
SELECT g."group_id", p."permission_id"
FROM "public"."groups" g
JOIN "public"."permissions" p
  ON (
    (g."name" IN ('owner', 'trainer') AND p."code" IN (
      'nutrition_plan.read',
      'nutrition_plan.create',
      'nutrition_plan.update',
      'nutrition_plan.delete'
    ))
    OR
    (g."name" IN ('staff', 'member') AND p."code" = 'nutrition_plan.read')
  )
WHERE g."deleted_at" IS NULL
ON CONFLICT ("group_id", "permission_id") DO NOTHING;

COMMIT;
