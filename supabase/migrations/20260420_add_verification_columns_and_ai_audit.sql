-- 2026-04-20
-- Adds missing user verification data columns and AI audit history table.

BEGIN;

-- 1) Extend user_details for verification data capture.
ALTER TABLE public.user_details
  ADD COLUMN IF NOT EXISTS phone_number text,
  ADD COLUMN IF NOT EXISTS aadhar_number text,
  ADD COLUMN IF NOT EXISTS gmail_verified_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS phone_verified_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS aadhar_verified_at timestamp with time zone;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_details_phone_number_format_chk'
  ) THEN
    ALTER TABLE public.user_details
      ADD CONSTRAINT user_details_phone_number_format_chk
      CHECK (
        phone_number IS NULL
        OR phone_number ~ '^\+91[6-9][0-9]{9}$'
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_details_aadhar_number_format_chk'
  ) THEN
    ALTER TABLE public.user_details
      ADD CONSTRAINT user_details_aadhar_number_format_chk
      CHECK (
        aadhar_number IS NULL
        OR aadhar_number ~ '^[2-9][0-9]{11}$'
      );
  END IF;
END $$;

-- 2) Create AI verification audit table for admin review history.
CREATE TABLE IF NOT EXISTS public.lawyer_verification_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  admin_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  source text NOT NULL DEFAULT 'groq_ai',
  model text,
  verdict text NOT NULL CHECK (verdict IN ('likely_valid', 'suspicious', 'insufficient_data')),
  confidence numeric(5,2) NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 100),
  summary text,
  important_info jsonb NOT NULL DEFAULT '{}'::jsonb,
  red_flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended_action text,
  extraction_preview text,
  raw_response jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lawyer_verification_audits_lawyer_created
  ON public.lawyer_verification_audits (lawyer_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_lawyer_verification_audits_admin_created
  ON public.lawyer_verification_audits (admin_id, created_at DESC);

ALTER TABLE public.lawyer_verification_audits ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'lawyer_verification_audits'
      AND policyname = 'Admins can read audit history'
  ) THEN
    CREATE POLICY "Admins can read audit history"
      ON public.lawyer_verification_audits
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'lawyer_verification_audits'
      AND policyname = 'Admins can insert audit history'
  ) THEN
    CREATE POLICY "Admins can insert audit history"
      ON public.lawyer_verification_audits
      FOR INSERT
      WITH CHECK (
        EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.role = 'admin'
        )
      );
  END IF;
END $$;

COMMIT;
