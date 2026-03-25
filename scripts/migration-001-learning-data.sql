-- Migration 001: Learning data tables
-- Run this in Supabase SQL Editor

-- 1. user_progress — page-level completion records
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES pdf_uploads(id) ON DELETE CASCADE,
  page_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT now(),
  time_spent_seconds INTEGER DEFAULT 0,
  UNIQUE(user_id, pdf_id, page_id)
);
CREATE INDEX IF NOT EXISTS idx_progress_user_pdf ON user_progress(user_id, pdf_id);

-- 2. quiz_attempts — quiz result records
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES pdf_uploads(id) ON DELETE CASCADE,
  section_id TEXT NOT NULL,
  quiz_title TEXT NOT NULL,
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  score_percentage NUMERIC(5,2) NOT NULL,
  total_points INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  answers JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_quiz_user_pdf ON quiz_attempts(user_id, pdf_id);

-- 3. wrong_answers — mistake book + spaced repetition
CREATE TABLE IF NOT EXISTS wrong_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES pdf_uploads(id) ON DELETE CASCADE,
  quiz_attempt_id UUID REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  section_id TEXT NOT NULL,
  question_index INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  user_answer TEXT,
  explanation TEXT NOT NULL,
  variant_questions JSONB,
  variant_status TEXT DEFAULT 'pending',
  next_review_at TIMESTAMPTZ,
  review_count INTEGER DEFAULT 0,
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wrong_user ON wrong_answers(user_id);
CREATE INDEX IF NOT EXISTS idx_wrong_review ON wrong_answers(user_id, variant_status, next_review_at);

-- 4. interaction_responses — interactive game records
CREATE TABLE IF NOT EXISTS interaction_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES pdf_uploads(id) ON DELETE CASCADE,
  page_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  game_type TEXT NOT NULL,
  response_data JSONB DEFAULT '{}',
  completed BOOLEAN DEFAULT true,
  score NUMERIC(5,2),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, pdf_id, page_id, game_type)
);
CREATE INDEX IF NOT EXISTS idx_interaction_user_pdf ON interaction_responses(user_id, pdf_id);

-- 5. learning_streaks — daily activity records
CREATE TABLE IF NOT EXISTS learning_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  activity_date DATE DEFAULT CURRENT_DATE,
  pages_completed INTEGER DEFAULT 0,
  quizzes_completed INTEGER DEFAULT 0,
  interactions_completed INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, activity_date)
);
CREATE INDEX IF NOT EXISTS idx_streaks_user_date ON learning_streaks(user_id, activity_date DESC);

-- 6. user_badges — user level + badges
CREATE TABLE IF NOT EXISTS user_badges (
  user_id TEXT PRIMARY KEY,
  badges JSONB DEFAULT '[]',
  total_xp INTEGER DEFAULT 0,
  current_streak_days INTEGER DEFAULT 0,
  longest_streak_days INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 7. RLS policies (permissive for admin client usage)
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE wrong_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE interaction_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "own_data" ON user_progress FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "own_data" ON quiz_attempts FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "own_data" ON wrong_answers FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "own_data" ON interaction_responses FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "own_data" ON learning_streaks FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "own_data" ON user_badges FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
