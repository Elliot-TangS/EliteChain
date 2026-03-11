"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, SkipBack, SkipForward, Loader2,
} from "lucide-react";
import type { SlidesNarrationContent, NarrationSegment } from "@/types/slides-narration";
import type { AudioMeta } from "@/types/slides-narration";

interface AudioLessonProps {
  pdfId: string;
  chapters?: { index: number; title: string; text: string }[];
}

// Flattened segment with metadata
interface FlatSegment {
  segment: NarrationSegment;
  chapterTitle: string;
  slideIndex: number;
  audioUrl: string;
  audioStartMs: number;
  audioEndMs: number;
}

export default function AudioLesson({ pdfId, chapters }: AudioLessonProps) {
  const [slidesContent, setSlidesContent] = useState<SlidesNarrationContent | null>(null);
  const [audioMeta, setAudioMeta] = useState<AudioMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentSlideAudioIdx, setCurrentSlideAudioIdx] = useState(-1);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Build flat segment list with audio timing info
  const flatSegments: FlatSegment[] = [];
  if (slidesContent) {
    slidesContent.chapters.forEach((ch) => {
      ch.slides.forEach((sl) => {
        const audioSeg = audioMeta?.segments.find((a) => a.slide_index === sl.slide_index);
        sl.narration.forEach((seg) => {
          const ts = audioSeg?.word_timestamps.find((w) => w.segment_id === seg.id);
          flatSegments.push({
            segment: seg,
            chapterTitle: ch.chapter_title,
            slideIndex: sl.slide_index,
            audioUrl: audioSeg?.audio_url || "",
            audioStartMs: ts?.start || 0,
            audioEndMs: ts?.end || 0,
          });
        });
      });
    });
  }

  const totalSegments = flatSegments.length;
  const current = flatSegments[currentIdx];
  const prev = flatSegments[currentIdx - 1];
  const next = flatSegments[currentIdx + 1];

  // Load content
  const loadContent = useCallback(async () => {
    if (pdfId === "demo") {
      setSlidesContent(DEMO_CONTENT);
      setLoading(false);
      return;
    }

    let chaptersData = chapters;
    if (!chaptersData) {
      const stored = sessionStorage.getItem("chapters");
      if (stored) chaptersData = JSON.parse(stored);
    }

    if (!chaptersData || chaptersData.length === 0) {
      setError("No chapter data available.");
      setLoading(false);
      return;
    }

    const ch = chaptersData[0];
    try {
      const res = await fetch("/api/generate/slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdf_id: pdfId,
          chapter_index: ch.index ?? 0,
          chapter_text: ch.text,
          chapter_title: ch.title,
        }),
      });

      if (!res.ok) throw new Error((await res.json()).error || "Failed");
      const data = await res.json();
      setSlidesContent(data.slides_content);
    } catch (err) {
      console.error("Failed to load audio lesson:", err);
      setError(err instanceof Error ? err.message : "Failed");
    }
    setLoading(false);
  }, [pdfId, chapters]);

  useEffect(() => { loadContent(); }, [loadContent]);

  // Generate TTS
  const generateAudio = useCallback(async () => {
    if (!slidesContent || pdfId === "demo" || audioMeta || audioLoading) return;
    setAudioLoading(true);
    try {
      let chaptersData = chapters;
      if (!chaptersData) {
        const stored = sessionStorage.getItem("chapters");
        if (stored) chaptersData = JSON.parse(stored);
      }

      const res = await fetch("/api/generate/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdf_id: pdfId,
          chapter_index: chaptersData?.[0]?.index ?? 0,
          slides_content: slidesContent,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAudioMeta(data.audio_meta);
        const hasAnyAudio = data.audio_meta?.segments?.some((s: { audio_url: string }) => s.audio_url);
        if (!hasAnyAudio) {
          setAudioError("Audio generated but no files created. Check server logs.");
        }
      } else {
        const errData = await res.json().catch(() => ({ error: "Unknown error" }));
        console.error("[AudioLesson] TTS failed:", errData);
        setAudioError(`Audio generation failed: ${errData.error || res.statusText}`);
      }
    } catch (err) {
      console.warn("TTS failed:", err);
      setAudioError(`Audio error: ${err instanceof Error ? err.message : "Unknown"}`);
    }
    setAudioLoading(false);
  }, [slidesContent, pdfId, chapters, audioMeta, audioLoading]);

  useEffect(() => {
    if (slidesContent && !audioMeta) generateAudio();
  }, [slidesContent, audioMeta, generateAudio]);

  // Audio playback: play per-slide audio and track segment within it
  useEffect(() => {
    const audio = audioRef.current;
    if (!current) return;

    if (!isPlaying) {
      if (audio && !audio.paused) {
        audio.pause();
      }
      return;
    }

    if (!audio) return;
    const hasRealAudio = !!current.audioUrl;
    
    if (hasRealAudio) {
      if (currentSlideAudioIdx !== current.slideIndex) {
        console.log(`[AudioLesson] Loading new audio for slide ${current.slideIndex}:`, current.audioUrl);
        audio.src = current.audioUrl;
        audio.playbackRate = speed;
        setCurrentSlideAudioIdx(current.slideIndex);
        audio.currentTime = current.audioStartMs / 1000;
        audio.play().catch((err) => console.error("[AudioLesson] Playback error:", err));
      } else {
        // If already on the correct slide but paused, just resume
        if (audio.paused) {
          audio.play().catch((err) => console.error("[AudioLesson] Playback resume error:", err));
        }
      }
    } else {
      // Simulated playback without real audio
      const duration = (current.segment.estimated_duration * 1000) / speed;
      const timer = setTimeout(() => {
        if (currentIdx < totalSegments - 1) {
          setCurrentIdx((i) => i + 1);
        } else {
          setIsPlaying(false);
        }
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentIdx, current, speed, currentSlideAudioIdx, totalSegments]);

  // Track time updates for real audio
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioMeta) return;

    const onTimeUpdate = () => {
      const currentMs = audio.currentTime * 1000;
      const slideIdx = flatSegments[currentIdx]?.slideIndex;
      const audioSeg = audioMeta.segments.find((a) => a.slide_index === slideIdx);
      if (!audioSeg) return;

      // Find which segment we're in
      for (let i = flatSegments.length - 1; i >= 0; i--) {
        const fs = flatSegments[i];
        if (fs.slideIndex === slideIdx && currentMs >= fs.audioStartMs && currentMs < fs.audioEndMs) {
          if (i !== currentIdx) setCurrentIdx(i);
          break;
        }
      }
    };

    const onEnded = () => {
      // Find next segment that's on a different slide
      const currentSlide = flatSegments[currentIdx]?.slideIndex;
      const nextDiffSlide = flatSegments.findIndex((fs, i) => i > currentIdx && fs.slideIndex !== currentSlide);
      if (nextDiffSlide >= 0) {
        setCurrentIdx(nextDiffSlide);
        setCurrentSlideAudioIdx(-1); // Force reload
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [audioMeta, currentIdx, flatSegments]);

  // Update speed
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  const skipBack = () => { setCurrentIdx((i) => Math.max(0, i - 1)); setCurrentSlideAudioIdx(-1); };
  const skipForward = () => { setCurrentIdx((i) => Math.min(totalSegments - 1, i + 1)); setCurrentSlideAudioIdx(-1); };
  const togglePlay = () => setIsPlaying((p) => !p);

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const cycleSpeed = () => {
    const idx = speeds.indexOf(speed);
    setSpeed(speeds[(idx + 1) % speeds.length]);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 text-brand-coral-500 animate-spin" />
        <p className="text-text-gray font-medium">Preparing audio lesson...</p>
      </div>
    );
  }

  if (error || !current) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4">
        <p className="text-red-500 font-medium">{error || "No content"}</p>
        <button
          onClick={() => { setLoading(true); setError(null); loadContent(); }}
          className="px-4 py-2 bg-brand-coral-500 text-white rounded-lg text-sm font-semibold hover:bg-brand-coral-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Progress calculation
  let elapsedSec = 0;
  let totalSec = 0;
  flatSegments.forEach((fs, i) => {
    totalSec += fs.segment.estimated_duration;
    if (i < currentIdx) elapsedSec += fs.segment.estimated_duration;
  });
  const progressPct = totalSec > 0 ? (elapsedSec / totalSec) * 100 : 0;

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-[#FFFAF5] to-[#FFF5EC]">
      <audio ref={audioRef} preload="auto" />

      {/* Audio loading indicator */}
      {audioLoading && (
        <div className="flex items-center justify-center gap-2 py-2 bg-orange-50 border-b border-orange-100">
          <Loader2 className="w-3 h-3 animate-spin text-brand-coral-500" />
          <span className="text-xs text-brand-coral-500 font-medium">Generating voice audio...</span>
        </div>
      )}
      {audioError && !audioLoading && (
        <div className="flex items-center justify-center gap-2 py-2 bg-red-50 border-b border-red-100">
          <span className="text-xs text-red-500 font-medium">{audioError}</span>
        </div>
      )}

      {/* Main subtitle area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 md:px-16 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {prev && (
            <motion.p
              key={`prev-${currentIdx}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.25 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-base md:text-lg text-gray-400 text-center max-w-2xl mb-8 leading-relaxed"
            >
              {prev.segment.text}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.p
            key={`current-${currentIdx}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="text-xl md:text-3xl font-bold text-text-dark text-center max-w-2xl leading-relaxed"
          >
            {current.segment.text}
          </motion.p>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {next && (
            <motion.p
              key={`next-${currentIdx}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 0.25, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-base md:text-lg text-gray-400 text-center max-w-2xl mt-8 leading-relaxed"
            >
              {next.segment.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="text-center pb-4">
        <p className="text-xs text-gray-400 font-medium">
          {current.chapterTitle} 
          <span className="ml-2 px-1.5 py-0.5 rounded bg-gray-100 text-[10px] text-gray-500">
            {current.audioUrl ? "Real Audio" : "Mock Audio"}
          </span>
        </p>
        <p className="text-[11px] text-gray-300 mt-0.5">Segment {currentIdx + 1} / {totalSegments}</p>
      </div>

      {/* Controls */}
      <div className="px-6 pb-8 max-w-lg mx-auto w-full space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-medium tabular-nums w-10 text-right">
            {formatTime(elapsedSec)}
          </span>
          <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-brand-coral-500 rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-xs text-gray-400 font-medium tabular-nums w-10">
            {formatTime(totalSec)}
          </span>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button
            onClick={cycleSpeed}
            className="text-xs font-bold text-gray-500 hover:text-text-dark bg-gray-100 px-3 py-1.5 rounded-full transition-colors min-w-[48px]"
          >
            {speed}x
          </button>

          <button onClick={skipBack} className="text-gray-400 hover:text-gray-600 transition-colors">
            <SkipBack className="w-6 h-6" />
          </button>

          <button
            onClick={togglePlay}
            className="w-14 h-14 rounded-full bg-text-dark text-white flex items-center justify-center hover:bg-gray-800 transition-all active:scale-95 shadow-lg"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 translate-x-0.5" />}
          </button>

          <button onClick={skipForward} className="text-gray-400 hover:text-gray-600 transition-colors">
            <SkipForward className="w-6 h-6" />
          </button>

          <div className="min-w-[48px]" />
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ── Demo content ──────────────────────────────────────────

const DEMO_CONTENT: SlidesNarrationContent = {
  title: "Economic Systems",
  total_slides: 6,
  chapters: [{
    chapter_index: 0,
    chapter_title: "Introduction to Economic Systems",
    slides: [
      { slide_index: 0, visual: { headline: "", bullets: [], layout: "title", image_suggestion: "", accent_color: "", icon_suggestion: "" }, narration: [
        { id: "s0-n0", text: "Welcome to our lesson on Economic Systems.", estimated_duration: 2.5 },
        { id: "s0-n1", text: "Every society in history has had to answer three basic questions.", estimated_duration: 3.5 },
        { id: "s0-n2", text: "What to produce, how to produce it, and who gets what.", estimated_duration: 3.0 },
      ], estimated_duration: 9 },
      { slide_index: 1, visual: { headline: "", bullets: [], layout: "bullets", image_suggestion: "", accent_color: "", icon_suggestion: "" }, narration: [
        { id: "s1-n0", text: "Think of it like running a pizza shop.", estimated_duration: 2.5 },
        { id: "s1-n1", text: "You need to decide what toppings to offer, how many ovens to buy, and who gets to eat.", estimated_duration: 4.0 },
        { id: "s1-n2", text: "Nations face the exact same dilemma, just on a massive scale.", estimated_duration: 3.5 },
      ], estimated_duration: 10 },
      { slide_index: 2, visual: { headline: "", bullets: [], layout: "comparison", image_suggestion: "", accent_color: "", icon_suggestion: "" }, narration: [
        { id: "s2-n0", text: "Let us compare two opposite approaches.", estimated_duration: 2.5 },
        { id: "s2-n1", text: "A traditional economy is like a family recipe passed down for generations.", estimated_duration: 3.5 },
        { id: "s2-n2", text: "A market economy is like a competitive cooking show where the audience votes.", estimated_duration: 4.0 },
      ], estimated_duration: 10 },
      { slide_index: 3, visual: { headline: "", bullets: [], layout: "quote", image_suggestion: "", accent_color: "", icon_suggestion: "" }, narration: [
        { id: "s3-n0", text: "In a command economy, the government calls all the shots.", estimated_duration: 3.0 },
        { id: "s3-n1", text: "It decides what factories produce, how much workers earn, and what prices to set.", estimated_duration: 4.0 },
        { id: "s3-n2", text: "Think of it like a strict coach who controls every play on the field.", estimated_duration: 3.5 },
      ], estimated_duration: 10.5 },
      { slide_index: 4, visual: { headline: "", bullets: [], layout: "bullets", image_suggestion: "", accent_color: "", icon_suggestion: "" }, narration: [
        { id: "s4-n0", text: "Here is the reality: most countries today do not use just one system.", estimated_duration: 3.5 },
        { id: "s4-n1", text: "They mix elements of market and command economies.", estimated_duration: 3.0 },
        { id: "s4-n2", text: "The United States, for example, has free markets but also public schools and social security.", estimated_duration: 4.5 },
      ], estimated_duration: 11 },
      { slide_index: 5, visual: { headline: "", bullets: [], layout: "summary", image_suggestion: "", accent_color: "", icon_suggestion: "" }, narration: [
        { id: "s5-n0", text: "Let us recap what we have covered.", estimated_duration: 2.0 },
        { id: "s5-n1", text: "Every economy must decide what to produce, how, and for whom.", estimated_duration: 3.5 },
        { id: "s5-n2", text: "There is no perfect system, each comes with its own trade-offs.", estimated_duration: 3.0 },
        { id: "s5-n3", text: "Understanding these basics will help you make sense of the news and policy debates.", estimated_duration: 4.0 },
      ], estimated_duration: 12.5 },
    ],
  }],
};
