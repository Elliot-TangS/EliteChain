// ============================================================
// Slides & Narration + Audio Lesson Data Types
// ============================================================

export interface SlidesNarrationContent {
  title: string;
  total_slides: number;
  chapters: SlideChapter[];
}

export interface SlideChapter {
  chapter_index: number;
  chapter_title: string;
  slides: Slide[];
}

export interface Slide {
  slide_index: number;

  // Visual layer (Slides & Narration)
  visual: {
    headline: string;
    bullets: string[];
    layout: "title" | "bullets" | "comparison" | "image_focus" | "quote" | "summary";
    image_suggestion: string;
    accent_color: string;
    icon_suggestion: string;
  };

  // Audio layer (both modes)
  narration: NarrationSegment[];

  // Estimated duration in seconds
  estimated_duration: number;
}

export interface NarrationSegment {
  id: string;
  text: string;
  estimated_duration: number;

  // Filled after TTS generation
  audio_start?: number;
  audio_end?: number;
}

// ============================================================
// TTS Audio Metadata (Phase 2)
// ============================================================

export interface AudioMeta {
  segments: AudioSegment[];
  full_audio_url: string;
  full_duration: number;
}

export interface AudioSegment {
  slide_index: number;
  audio_url: string;
  duration: number;
  word_timestamps: {
    segment_id: string;
    start: number;
    end: number;
  }[];
}

// ============================================================
// Timeline for subtitle sync (Phase 3/4)
// ============================================================

export interface TimelineEntry {
  segment_id: string;
  text: string;
  start_ms: number;
  end_ms: number;
  slide_index: number;
  words?: WordTiming[];
}

export interface WordTiming {
  word: string;
  start_ms: number;
  end_ms: number;
}
