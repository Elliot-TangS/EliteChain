-- ============================================================
-- ADD chapter_index to generated_content
-- Run this in your Supabase SQL Editor AFTER the base migration
-- ============================================================

-- 1. Add chapter_index column
ALTER TABLE public.generated_content 
  ADD COLUMN IF NOT EXISTS chapter_index INTEGER DEFAULT 0;

-- 2. Drop old unique constraint and add new one
ALTER TABLE public.generated_content 
  DROP CONSTRAINT IF EXISTS generated_content_pdf_id_content_type_key;

-- Create new unique constraint including chapter_index
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'generated_content_pdf_chapter_type_key'
  ) THEN
    ALTER TABLE public.generated_content 
      ADD CONSTRAINT generated_content_pdf_chapter_type_key 
      UNIQUE (pdf_id, content_type, chapter_index);
  END IF;
END $$;

-- 3. Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_content_chapter 
  ON public.generated_content(pdf_id, chapter_index);
