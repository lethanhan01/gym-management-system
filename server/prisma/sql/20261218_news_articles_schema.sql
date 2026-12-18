-- ============================================================================
-- RoGym Migration: News Articles (Tin tuc & Thong bao CLB)
-- Idempotent: co the chay lai an toan tren PostgreSQL VPS / Supabase SQL Editor.
-- ============================================================================

BEGIN;

DO $$
BEGIN
  CREATE TYPE "public"."news_category" AS ENUM (
    'promotion',
    'gym_announcement',
    'fitness_news',
    'training_nutrition',
    'event'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "public"."news_status" AS ENUM (
    'draft',
    'published',
    'archived'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "public"."news_articles" (
  "news_id" BIGSERIAL NOT NULL,
  "slug" VARCHAR(180) NOT NULL,
  "title" VARCHAR(180) NOT NULL,
  "summary" VARCHAR(400) NOT NULL,
  "content" TEXT NOT NULL,
  "category" "public"."news_category" NOT NULL,
  "status" "public"."news_status" NOT NULL DEFAULT 'draft',
  "is_pinned" BOOLEAN NOT NULL DEFAULT false,
  "cover_image_url" VARCHAR(1000),
  "cover_file_id" BIGINT,
  "published_at" TIMESTAMP(6),
  "line_notified_at" TIMESTAMP(6),
  "created_by_user_id" BIGINT,
  "updated_by_user_id" BIGINT,
  "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMP(6),

  CONSTRAINT "news_articles_pkey" PRIMARY KEY ("news_id"),
  CONSTRAINT "news_articles_slug_key" UNIQUE ("slug"),
  CONSTRAINT "news_articles_cover_file_id_fkey"
    FOREIGN KEY ("cover_file_id") REFERENCES "public"."files"("file_id")
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "news_articles_created_by_user_id_fkey"
    FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("user_id")
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "news_articles_updated_by_user_id_fkey"
    FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("user_id")
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "news_articles_deleted_at_status_is_pinned_published_at_idx"
  ON "public"."news_articles"("deleted_at", "status", "is_pinned" DESC, "published_at" DESC);

CREATE INDEX IF NOT EXISTS "news_articles_deleted_at_status_category_published_at_idx"
  ON "public"."news_articles"("deleted_at", "status", "category", "published_at" DESC);

CREATE INDEX IF NOT EXISTS "news_articles_created_by_user_id_idx"
  ON "public"."news_articles"("created_by_user_id");

CREATE INDEX IF NOT EXISTS "news_articles_cover_file_id_idx"
  ON "public"."news_articles"("cover_file_id");

ALTER TABLE "public"."news_articles" ENABLE ROW LEVEL SECURITY;

-- Cap quyen va chinh sach RLS cho role backend "rogym" (tren PostgreSQL VPS)
-- Van giu chan truy cap truc tiep tu PostgREST anon/authenticated tren Supabase.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'rogym') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "public"."news_articles" TO "rogym";
    GRANT USAGE, SELECT ON SEQUENCE "public"."news_articles_news_id_seq" TO "rogym";
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = 'news_articles'
        AND policyname = 'news_articles_rogym_backend_all'
    ) THEN
      CREATE POLICY "news_articles_rogym_backend_all"
        ON "public"."news_articles"
        FOR ALL
        TO "rogym"
        USING (true)
        WITH CHECK (true);
    END IF;
  END IF;
END $$;

COMMIT;
