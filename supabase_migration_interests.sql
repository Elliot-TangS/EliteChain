-- Migration: Add hierarchical interest_categories to kys_profiles
-- Format: { "sports": ["soccer","basketball"], "entertainment": ["anime"] }

ALTER TABLE public.kys_profiles
  ADD COLUMN IF NOT EXISTS interest_categories JSONB DEFAULT '{}';

-- Keep existing interests[] column for backward compatibility.
-- New code writes to both; old code reads from interests[].
