-- ============================================================================
-- RoGym Migration: Nutrition Plan Meal Items (Danh sách dòng thực phẩm chi tiết)
-- Idempotent: có thể chạy lại an toàn trên PostgreSQL VPS.
-- Yêu cầu chạy sau: server/prisma/sql/20261128_chat_flex_and_nutrition.sql
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS "public"."nutrition_plan_meal_items" (
  "item_id" BIGSERIAL NOT NULL,
  "meal_id" BIGINT NOT NULL,
  "order_index" INTEGER NOT NULL,
  "food_name" VARCHAR(120) NOT NULL,
  "quantity" DECIMAL(8, 2) NOT NULL,
  "unit" VARCHAR(30) NOT NULL DEFAULT 'g',
  "deleted_at" TIMESTAMP(6),

  CONSTRAINT "nutrition_plan_meal_items_pkey" PRIMARY KEY ("item_id"),
  CONSTRAINT "nutrition_plan_meal_items_meal_id_fkey"
    FOREIGN KEY ("meal_id") REFERENCES "public"."nutrition_plan_meals"("meal_id")
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "nutrition_plan_meal_items_order_index_check"
    CHECK ("order_index" >= 1),
  CONSTRAINT "nutrition_plan_meal_items_quantity_check"
    CHECK ("quantity" > 0)
);

CREATE INDEX IF NOT EXISTS "nutrition_plan_meal_items_meal_id_order_index_idx"
  ON "public"."nutrition_plan_meal_items"("meal_id", "order_index");

COMMIT;
