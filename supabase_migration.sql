-- Run this script in your Supabase SQL Editor to set up the Learn Your Way database.

-- 1. Create profiles table (now populated via API or Clerk webhook)
CREATE TABLE public.profiles (
  id VARCHAR PRIMARY KEY, -- Changed to VARCHAR for Clerk IDs like 'user_2xyz...'
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- (Removed Supabase auth.users trigger because Clerk manages users)

-- Create a helper function to get the Clerk user ID from the JWT request
create or replace function requesting_user_id()
returns text
language sql stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::text;
$$;

-- 2. Create KYS Profiles Table
CREATE TABLE public.kys_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  education_level TEXT NOT NULL,
  learning_goal TEXT NOT NULL,
  preferred_modes TEXT[] NOT NULL DEFAULT '{"immersive_text"}',
  interests TEXT[] NOT NULL DEFAULT '{}',
  completed BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);
CREATE INDEX IF NOT EXISTS idx_kys_user_id ON public.kys_profiles(user_id);

-- 3. Create PDF Uploads Table
CREATE TABLE public.pdf_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  page_count INTEGER,
  storage_path TEXT NOT NULL,
  prior_knowledge TEXT DEFAULT 'beginner',
  extracted_text TEXT,
  status TEXT DEFAULT 'uploaded',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_pdf_user_id ON public.pdf_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_pdf_status ON public.pdf_uploads(status);

-- 4. Create Generated Content Table
CREATE TABLE public.generated_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content JSONB NOT NULL,
  kys_snapshot JSONB,
  status TEXT DEFAULT 'generating',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(pdf_id, content_type)
);
CREATE INDEX IF NOT EXISTS idx_content_pdf_id ON public.generated_content(pdf_id);

-- 5. Create Quiz Results Table
CREATE TABLE public.quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  quiz_type TEXT NOT NULL,
  chapter_index INTEGER,
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  score_percentage NUMERIC(5,2),
  time_spent_seconds INTEGER,
  answers JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_quiz_user_id ON public.quiz_results(user_id);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kys_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdf_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies
-- Profiles: users can read/update their own, and INSERT their own row
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (requesting_user_id() = id);
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (requesting_user_id() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (requesting_user_id() = id);

-- KYS Profiles
CREATE POLICY "kys_select" ON public.kys_profiles FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "kys_insert" ON public.kys_profiles FOR INSERT WITH CHECK (requesting_user_id() = user_id);
CREATE POLICY "kys_update" ON public.kys_profiles FOR UPDATE USING (requesting_user_id() = user_id);
CREATE POLICY "kys_delete" ON public.kys_profiles FOR DELETE USING (requesting_user_id() = user_id);

-- PDF Uploads
CREATE POLICY "pdf_select" ON public.pdf_uploads FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "pdf_insert" ON public.pdf_uploads FOR INSERT WITH CHECK (requesting_user_id() = user_id);
CREATE POLICY "pdf_update" ON public.pdf_uploads FOR UPDATE USING (requesting_user_id() = user_id);
CREATE POLICY "pdf_delete" ON public.pdf_uploads FOR DELETE USING (requesting_user_id() = user_id);

-- Generated Content
CREATE POLICY "content_select" ON public.generated_content FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "content_insert" ON public.generated_content FOR INSERT WITH CHECK (requesting_user_id() = user_id);
CREATE POLICY "content_update" ON public.generated_content FOR UPDATE USING (requesting_user_id() = user_id);

-- Quiz Results
CREATE POLICY "quiz_select" ON public.quiz_results FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "quiz_insert" ON public.quiz_results FOR INSERT WITH CHECK (requesting_user_id() = user_id);
CREATE POLICY "quiz_update" ON public.quiz_results FOR UPDATE USING (requesting_user_id() = user_id);

-- 8. Storage Configuration
INSERT INTO storage.buckets (id, name, public) VALUES ('pdfs', 'pdfs', false) ON CONFLICT DO NOTHING;

-- Storage RLS (text comparison, no UUID casting)
CREATE POLICY "storage_insert" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'pdfs' AND requesting_user_id() = (storage.foldername(name))[1]);
CREATE POLICY "storage_select" ON storage.objects
  FOR SELECT USING (bucket_id = 'pdfs' AND requesting_user_id() = (storage.foldername(name))[1]);
