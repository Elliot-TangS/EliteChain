-- ============================================================
-- Game World Tables — 知识岛屿 RPG 游戏化系统
-- 在 Supabase SQL Editor 中执行此脚本
-- ============================================================

-- 1. Islands 表 — 每个PDF每个用户一座岛屿
CREATE TABLE public.islands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pdf_id UUID NOT NULL REFERENCES public.pdf_uploads(id) ON DELETE CASCADE,
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  theme TEXT NOT NULL DEFAULT 'ruins',
  difficulty_rating INTEGER NOT NULL DEFAULT 3,
  regions JSONB NOT NULL DEFAULT '[]',
  paths JSONB NOT NULL DEFAULT '[]',
  total_concepts INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'generating',
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(pdf_id, user_id)
);
CREATE INDEX idx_islands_user_id ON public.islands(user_id);
CREATE INDEX idx_islands_pdf_id ON public.islands(pdf_id);
CREATE INDEX idx_islands_status ON public.islands(status);

-- 2. User Region Progress 表 — 用户在每个区域的进度
CREATE TABLE public.user_region_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  island_id UUID NOT NULL REFERENCES public.islands(id) ON DELETE CASCADE,
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  region_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'locked',
  encounters_completed TEXT[] DEFAULT '{}',
  boss_defeated BOOLEAN DEFAULT false,
  boss_best_mode TEXT,
  mastery NUMERIC(5,2) DEFAULT 0,
  key_items_collected TEXT[] DEFAULT '{}',
  xp_earned INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(island_id, user_id, region_id)
);
CREATE INDEX idx_region_progress_island ON public.user_region_progress(island_id);
CREATE INDEX idx_region_progress_user ON public.user_region_progress(user_id);

-- 3. Battle Records 表 — 战斗历史记录
CREATE TABLE public.battle_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  island_id UUID NOT NULL REFERENCES public.islands(id) ON DELETE CASCADE,
  user_id VARCHAR NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  region_id TEXT NOT NULL,
  encounter_id TEXT NOT NULL,
  encounter_type TEXT NOT NULL,
  result TEXT NOT NULL,
  questions_answered JSONB DEFAULT '[]',
  combo_max INTEGER DEFAULT 0,
  bets JSONB DEFAULT '[]',
  player_hp_remaining INTEGER,
  enemy_hp_remaining INTEGER,
  xp_earned INTEGER DEFAULT 0,
  loot_dropped JSONB DEFAULT '[]',
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_battle_records_island ON public.battle_records(island_id);
CREATE INDEX idx_battle_records_user ON public.battle_records(user_id);

-- 4. Enable RLS
ALTER TABLE public.islands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_region_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.battle_records ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies — Islands
CREATE POLICY "islands_select" ON public.islands
  FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "islands_insert" ON public.islands
  FOR INSERT WITH CHECK (requesting_user_id() = user_id);
CREATE POLICY "islands_update" ON public.islands
  FOR UPDATE USING (requesting_user_id() = user_id);
CREATE POLICY "islands_delete" ON public.islands
  FOR DELETE USING (requesting_user_id() = user_id);

-- RLS Policies — User Region Progress
CREATE POLICY "region_progress_select" ON public.user_region_progress
  FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "region_progress_insert" ON public.user_region_progress
  FOR INSERT WITH CHECK (requesting_user_id() = user_id);
CREATE POLICY "region_progress_update" ON public.user_region_progress
  FOR UPDATE USING (requesting_user_id() = user_id);

-- RLS Policies — Battle Records
CREATE POLICY "battle_records_select" ON public.battle_records
  FOR SELECT USING (requesting_user_id() = user_id);
CREATE POLICY "battle_records_insert" ON public.battle_records
  FOR INSERT WITH CHECK (requesting_user_id() = user_id);
