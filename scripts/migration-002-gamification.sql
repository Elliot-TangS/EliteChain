-- ============================================================
-- EliteChain Gamification System — Migration 002
-- Based on AI-Edu-Gamification-Complete-Scheme.md
-- ============================================================

-- 1. Content Graph: Topics + concepts extracted from PDFs
CREATE TABLE IF NOT EXISTS public.content_graph (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]',
  extracted_at TIMESTAMPTZ DEFAULT now(),
  model TEXT DEFAULT 'gemini-2.0-flash',
  UNIQUE(pdf_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_content_graph_user ON public.content_graph(user_id);
CREATE INDEX IF NOT EXISTS idx_content_graph_pdf ON public.content_graph(pdf_id);

-- 2. Concept Mastery: Per-user per-concept mastery with decay
CREATE TABLE IF NOT EXISTS public.concept_mastery (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  concept_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  mastery_score REAL DEFAULT 0 CHECK (mastery_score >= 0 AND mastery_score <= 100),
  review_count INT DEFAULT 0,
  consecutive_correct INT DEFAULT 0,
  last_reviewed_at TIMESTAMPTZ,
  decay_rate REAL DEFAULT 0.05,
  status TEXT DEFAULT 'locked' CHECK (status IN ('locked','available','in_progress','mastered')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, pdf_id, concept_id)
);
CREATE INDEX IF NOT EXISTS idx_mastery_user_pdf ON public.concept_mastery(user_id, pdf_id);
CREATE INDEX IF NOT EXISTS idx_mastery_status ON public.concept_mastery(user_id, status);

-- 3. Session Records: Full session history with interactions + rewards
CREATE TABLE IF NOT EXISTS public.session_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  topic_id TEXT,
  started_at TIMESTAMPTZ DEFAULT now(),
  ended_at TIMESTAMPTZ,
  interactions JSONB DEFAULT '[]',
  session_stats JSONB DEFAULT '{}',
  rewards_earned JSONB DEFAULT '[]',
  phase TEXT DEFAULT 'onboarding' CHECK (phase IN ('discovery','onboarding','early_scaffolding','deep_scaffolding','endgame')),
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_session_user ON public.session_records(user_id);
CREATE INDEX IF NOT EXISTS idx_session_user_pdf ON public.session_records(user_id, pdf_id);

-- 4. Knowledge Cards: Collectible concept cards with rarity
CREATE TABLE IF NOT EXISTS public.knowledge_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  concept_id TEXT NOT NULL,
  concept_title TEXT NOT NULL,
  concept_definition TEXT,
  rarity TEXT DEFAULT 'common' CHECK (rarity IN ('common','rare','legendary')),
  visual_hint TEXT,
  collected_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, concept_id)
);
CREATE INDEX IF NOT EXISTS idx_cards_user ON public.knowledge_cards(user_id);

-- 5. Achievement Definitions: Catalog of all achievements
CREATE TABLE IF NOT EXISTS public.achievement_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  condition_type TEXT NOT NULL,
  condition_threshold INT NOT NULL,
  xp_reward INT DEFAULT 0,
  rarity TEXT DEFAULT 'common'
);

-- 6. User Achievements: Earned achievements
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL REFERENCES public.achievement_definitions(id),
  earned_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);
CREATE INDEX IF NOT EXISTS idx_user_achievements ON public.user_achievements(user_id);

-- 7. Mystery Rewards: Reward history
CREATE TABLE IF NOT EXISTS public.mystery_rewards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('bonus_xp','card_common','card_rare','card_legendary','streak_freeze','fun_fact','skip_token','nothing')),
  reward_value JSONB DEFAULT '{}',
  source TEXT DEFAULT 'session_complete',
  claimed_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_mystery_user ON public.mystery_rewards(user_id);

-- 8. Streak Freezes: Inventory of streak protection items
CREATE TABLE IF NOT EXISTS public.streak_freezes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  acquired_at TIMESTAMPTZ DEFAULT now(),
  used_at TIMESTAMPTZ,
  used BOOLEAN DEFAULT false
);
CREATE INDEX IF NOT EXISTS idx_freezes_user ON public.streak_freezes(user_id, used);

-- 9. Spaced Review Queue: Dedicated spaced repetition system
CREATE TABLE IF NOT EXISTS public.spaced_review_queue (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  concept_id TEXT NOT NULL,
  interaction_type TEXT,
  original_error JSONB,
  variations JSONB DEFAULT '[]',
  consecutive_correct INT DEFAULT 0,
  next_review_at TIMESTAMPTZ NOT NULL,
  last_reviewed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','reviewed','mastered')),
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_review_queue_user ON public.spaced_review_queue(user_id, next_review_at);
CREATE INDEX IF NOT EXISTS idx_review_queue_status ON public.spaced_review_queue(user_id, status);

-- 10. User Gamification State: Extended state machine
CREATE TABLE IF NOT EXISTS public.user_gamification_state (
  user_id TEXT PRIMARY KEY,
  current_phase TEXT DEFAULT 'discovery' CHECK (current_phase IN ('discovery','onboarding','early_scaffolding','deep_scaffolding','endgame')),
  total_concepts_mastered INT DEFAULT 0,
  total_study_minutes REAL DEFAULT 0,
  total_sessions INT DEFAULT 0,
  cards_collected INT DEFAULT 0,
  streak_freezes_available INT DEFAULT 0,
  skip_tokens_available INT DEFAULT 0,
  last_session_at TIMESTAMPTZ,
  last_mystery_reward_at TIMESTAMPTZ,
  difficulty_level INT DEFAULT 3 CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- Seed: Achievement Definitions (~25 achievements)
-- ============================================================
INSERT INTO public.achievement_definitions (id, name, description, icon, category, condition_type, condition_threshold, xp_reward, rarity) VALUES
  -- Mastery milestones
  ('concepts_5',      'First Steps',        'Master 5 concepts',                    '🌱', 'mastery',   'concepts_mastered',    5,    50,  'common'),
  ('concepts_25',     'Knowledge Seeker',   'Master 25 concepts',                   '📚', 'mastery',   'concepts_mastered',    25,   150, 'rare'),
  ('concepts_100',    'Walking Encyclopedia','Master 100 concepts',                  '🧠', 'mastery',   'concepts_mastered',    100,  500, 'legendary'),
  -- Session milestones
  ('sessions_1',      'First Session',      'Complete your first learning session',  '🎯', 'sessions',  'sessions_completed',   1,    25,  'common'),
  ('sessions_10',     'Regular Learner',    'Complete 10 sessions',                  '📖', 'sessions',  'sessions_completed',   10,   100, 'common'),
  ('sessions_50',     'Dedicated Scholar',  'Complete 50 sessions',                  '🎓', 'sessions',  'sessions_completed',   50,   300, 'rare'),
  ('sessions_100',    'Learning Machine',   'Complete 100 sessions',                 '🤖', 'sessions',  'sessions_completed',   100,  500, 'legendary'),
  -- Streak milestones
  ('streak_3',        'Getting Started',    'Maintain a 3-day streak',              '🔥', 'streak',    'streak_days',          3,    30,  'common'),
  ('streak_7',        'Week Warrior',       'Maintain a 7-day streak',              '💪', 'streak',    'streak_days',          7,    75,  'common'),
  ('streak_14',       'Fortnight Focus',    'Maintain a 14-day streak',             '⚡', 'streak',    'streak_days',          14,   200, 'rare'),
  ('streak_30',       'Monthly Master',     'Maintain a 30-day streak',             '👑', 'streak',    'streak_days',          30,   500, 'legendary'),
  -- Card collection
  ('cards_10',        'Card Starter',       'Collect 10 knowledge cards',           '🃏', 'cards',     'cards_collected',      10,   50,  'common'),
  ('cards_50',        'Card Collector',     'Collect 50 knowledge cards',           '🎴', 'cards',     'cards_collected',      50,   200, 'rare'),
  ('cards_100',       'Card Master',        'Collect 100 knowledge cards',          '✨', 'cards',     'cards_collected',      100,  500, 'legendary'),
  -- Create interactions
  ('create_5',        'Creator Spark',      'Complete 5 creative interactions',     '🎨', 'create',    'create_interactions',  5,    75,  'common'),
  ('create_25',       'Creative Mind',      'Complete 25 creative interactions',    '💡', 'create',    'create_interactions',  25,   250, 'rare'),
  ('create_50',       'Innovation Engine',  'Complete 50 creative interactions',    '🚀', 'create',    'create_interactions',  50,   500, 'legendary'),
  -- Boss battles
  ('boss_1',          'Boss Slayer',        'Win your first boss battle',           '⚔️', 'boss',      'boss_battles_won',     1,    50,  'common'),
  ('boss_5',          'Boss Hunter',        'Win 5 boss battles',                   '🗡️', 'boss',      'boss_battles_won',     5,    200, 'rare'),
  -- Perfect sessions
  ('perfect_1',       'Flawless',           'Complete a session with 100% accuracy','💎', 'perfect',   'perfect_sessions',     1,    100, 'common'),
  ('perfect_5',       'Perfectionist',      'Complete 5 perfect sessions',          '🏆', 'perfect',   'perfect_sessions',     5,    300, 'rare'),
  -- Error recovery
  ('redeem_5',        'Comeback Kid',       'Redeem 5 error concepts',             '🔄', 'recovery',  'errors_redeemed',      5,    75,  'common'),
  ('redeem_25',       'Resilient Mind',     'Redeem 25 error concepts',            '💪', 'recovery',  'errors_redeemed',      25,   250, 'rare'),
  -- XP milestones
  ('xp_500',          'XP Hunter',          'Earn 500 total XP',                   '⭐', 'xp',        'total_xp',             500,  0,   'common'),
  ('xp_2000',         'XP Champion',        'Earn 2000 total XP',                  '🌟', 'xp',        'total_xp',             2000, 0,   'rare'),
  ('xp_5000',         'XP Legend',          'Earn 5000 total XP',                  '💫', 'xp',        'total_xp',             5000, 0,   'legendary')
ON CONFLICT (id) DO NOTHING;
