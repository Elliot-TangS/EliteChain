-- ============================================================
-- Create dedicated 'audio' storage bucket for TTS audio files
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. Create the audio bucket (private, requires signed URLs)
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio', 'audio', false)
ON CONFLICT DO NOTHING;

-- 2. Storage RLS policies for the audio bucket
-- Uses service-role (admin client) for uploads, so these are for
-- any future direct-access needs.

CREATE POLICY "audio_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'audio'
    AND requesting_user_id() = (storage.foldername(name))[1]
  );

CREATE POLICY "audio_select" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'audio'
    AND requesting_user_id() = (storage.foldername(name))[1]
  );

CREATE POLICY "audio_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'audio'
    AND requesting_user_id() = (storage.foldername(name))[1]
  );
