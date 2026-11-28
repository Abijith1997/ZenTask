-- =============================================================================
-- Migration: 20261128000000_initial_schema.sql
-- Description: Initial idempotent baseline schema for ZenTask matching the
--              existing Supabase PostgreSQL database (tables, comments, indexes,
--              Row Level Security policies, and Storage buckets).
-- =============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Migration Ledger Schema (compatible with Supabase CLI & custom SQL runner)
CREATE SCHEMA IF NOT EXISTS supabase_migrations;

CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (
  version text NOT NULL PRIMARY KEY,
  statements text[],
  name text
);

-- =============================================================================
-- 3. Table: public."Users"
-- =============================================================================
CREATE TABLE IF NOT EXISTS public."Users" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  "F_Name" text NULL,
  "L_Name" text NULL,
  "Phone" text NULL,
  "Display_name" text NOT NULL,
  profile_pic text NULL,
  email text NULL,
  CONSTRAINT "Users_pkey" PRIMARY KEY (id)
);

COMMENT ON TABLE public."Users" IS 'To save user data';
COMMENT ON COLUMN public."Users"."F_Name" IS 'First name';
COMMENT ON COLUMN public."Users"."L_Name" IS 'Last Name';
COMMENT ON COLUMN public."Users"."Phone" IS 'Mobile Number';
COMMENT ON COLUMN public."Users"."Display_name" IS 'Preferred display name';
COMMENT ON COLUMN public."Users".profile_pic IS 'Picture upload to bucket link';
COMMENT ON COLUMN public."Users".email IS 'Email id';

CREATE INDEX IF NOT EXISTS idx_users_email ON public."Users" (email);

-- =============================================================================
-- 4. Table: public."Todo"
-- =============================================================================
CREATE TABLE IF NOT EXISTS public."Todo" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  description character varying NULL,
  completed boolean NOT NULL DEFAULT false,
  uid uuid NOT NULL,
  "Title" text NOT NULL,
  "Due" timestamptz NULL,
  "Gemini_ID" text NULL,
  "Tags" jsonb NULL,
  "Priority" text NULL,
  CONSTRAINT "Todo_pkey" PRIMARY KEY (id)
);

COMMENT ON TABLE public."Todo" IS 'To save todo and states';
COMMENT ON COLUMN public."Todo".uid IS 'User id';
COMMENT ON COLUMN public."Todo"."Due" IS 'Due date time';
COMMENT ON COLUMN public."Todo"."Gemini_ID" IS 'Bucket_ID to save gemini chat';
COMMENT ON COLUMN public."Todo"."Tags" IS 'Various tags of the tasks';
COMMENT ON COLUMN public."Todo"."Priority" IS 'Priority of the tasks';

CREATE INDEX IF NOT EXISTS idx_todo_uid ON public."Todo" (uid);
CREATE INDEX IF NOT EXISTS idx_todo_due ON public."Todo" ("Due");

-- =============================================================================
-- 5. Table: public."Notes"
-- =============================================================================
CREATE TABLE IF NOT EXISTS public."Notes" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  "Content" character varying NOT NULL,
  uuid uuid NOT NULL DEFAULT gen_random_uuid(),
  "Title" text NULL,
  "Pinned" boolean NULL DEFAULT false,
  "updatedAt" timestamptz NULL,
  "Image" text NULL,
  color text NULL,
  CONSTRAINT "Notes_pkey" PRIMARY KEY (id)
);

COMMENT ON TABLE public."Notes" IS 'To save the notes of users';
COMMENT ON COLUMN public."Notes"."Title" IS 'Title of the Note';
COMMENT ON COLUMN public."Notes"."Pinned" IS 'To check if the notes are pinned or not';
COMMENT ON COLUMN public."Notes"."updatedAt" IS 'The time at which the note was changed last';
COMMENT ON COLUMN public."Notes"."Image" IS 'To store images';
COMMENT ON COLUMN public."Notes".color IS 'Color of Note';

CREATE INDEX IF NOT EXISTS idx_notes_uuid ON public."Notes" (uuid);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON public."Notes" (created_at DESC);

-- =============================================================================
-- 6. Table: public."Test" (existing table in database)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public."Test" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "Text" text NOT NULL,
  "Number" bigint NULL,
  CONSTRAINT "Test_pkey" PRIMARY KEY (id)
);

-- =============================================================================
-- 7. Row Level Security (RLS) & Policies
-- =============================================================================
ALTER TABLE public."Users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Todo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Notes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Test" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- Users policies (scoped to auth.uid() = id)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'Users' AND policyname = 'Users can view own profile'
  ) THEN
    CREATE POLICY "Users can view own profile"
      ON public."Users"
      FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'Users' AND policyname = 'Users can insert own profile'
  ) THEN
    CREATE POLICY "Users can insert own profile"
      ON public."Users"
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'Users' AND policyname = 'Users can update own profile'
  ) THEN
    CREATE POLICY "Users can update own profile"
      ON public."Users"
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'Users' AND policyname = 'Users can delete own profile'
  ) THEN
    CREATE POLICY "Users can delete own profile"
      ON public."Users"
      FOR DELETE
      TO authenticated
      USING (auth.uid() = id);
  END IF;

  -- Todo policies (scoped to auth.uid() = uid)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'Todo' AND policyname = 'Users can manage own todos'
  ) THEN
    CREATE POLICY "Users can manage own todos"
      ON public."Todo"
      FOR ALL
      TO authenticated
      USING (auth.uid() = uid)
      WITH CHECK (auth.uid() = uid);
  END IF;

  -- Notes policies (scoped to auth.uid() = uuid)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'Notes' AND policyname = 'Users can manage own notes'
  ) THEN
    CREATE POLICY "Users can manage own notes"
      ON public."Notes"
      FOR ALL
      TO authenticated
      USING (auth.uid() = uuid)
      WITH CHECK (auth.uid() = uuid);
  END IF;
END
$$;

-- =============================================================================
-- 8. Storage Buckets & Policies (images, geminiresponse, profilepicture)
-- =============================================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'storage' AND table_name = 'buckets'
  ) THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES
      ('images', 'images', true, 5242880, NULL),
      ('geminiresponse', 'geminiresponse', true, NULL, NULL),
      ('profilepicture', 'profilepicture', true, NULL, NULL)
    ON CONFLICT (id) DO UPDATE
      SET public = EXCLUDED.public,
          file_size_limit = COALESCE(storage.buckets.file_size_limit, EXCLUDED.file_size_limit);

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read access for ZenTask buckets'
    ) THEN
      CREATE POLICY "Public read access for ZenTask buckets"
        ON storage.objects
        FOR SELECT
        TO public
        USING (bucket_id IN ('images', 'geminiresponse', 'profilepicture'));
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Authenticated upload for ZenTask buckets'
    ) THEN
      CREATE POLICY "Authenticated upload for ZenTask buckets"
        ON storage.objects
        FOR INSERT
        TO authenticated
        WITH CHECK (bucket_id IN ('images', 'geminiresponse', 'profilepicture'));
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Authenticated update for ZenTask buckets'
    ) THEN
      CREATE POLICY "Authenticated update for ZenTask buckets"
        ON storage.objects
        FOR UPDATE
        TO authenticated
        USING (bucket_id IN ('images', 'geminiresponse', 'profilepicture'));
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Authenticated delete for ZenTask buckets'
    ) THEN
      CREATE POLICY "Authenticated delete for ZenTask buckets"
        ON storage.objects
        FOR DELETE
        TO authenticated
        USING (bucket_id IN ('images', 'geminiresponse', 'profilepicture'));
    END IF;
  END IF;
END
$$;
