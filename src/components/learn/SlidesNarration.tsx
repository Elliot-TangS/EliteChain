"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, ChevronLeft, ChevronRight,
  Volume2, VolumeX, Loader2,
} from "lucide-react";
import SlideRenderer from "@/components/slides/SlideRenderer";
import type { SlidesNarrationContent, Slide } from "@/types/slides-narration";
import type { AudioMeta } from "@/types/slides-narration";

interface SlidesNarrationProps {
  pdfId: string;
  chapters?: { index: number; title: string; text: string }[];
}

export default function SlidesNarration({ pdfId, chapters }: SlidesNarrationProps) {
  const [slidesContent, setSlidesContent] = useState<SlidesNarrationContent | null>(null);
  const [audioMeta, setAudioMeta] = useState<AudioMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeNarrationIdx, setActiveNarrationIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoAdvanceRef = useRef(false);

  // All slides flattened
  const allSlides: Slide[] = slidesContent?.chapters.flatMap((ch) => ch.slides) || [];
  const currentSlide = allSlides[currentSlideIdx];
  const totalSlides = allSlides.length;

  // Load slides content
  const loadSlides = useCallback(async () => {
    if (pdfId === "demo") {
      try {
        const [slidesRes, audioRes] = await Promise.all([
          fetch("/demo-audio/slides.json"),
          fetch("/demo-audio/audio-meta.json"),
        ]);
        const slidesData = await slidesRes.json();
        const audioData = await audioRes.json();
        setSlidesContent(slidesData);
        setAudioMeta(audioData);
      } catch {
        setSlidesContent(DEMO_SLIDES);
      }
      setLoading(false);
      return;
    }

    let chaptersData = chapters;
    if (!chaptersData) {
      const stored = sessionStorage.getItem("chapters");
      if (stored) chaptersData = JSON.parse(stored);
    }

    if (!chaptersData || chaptersData.length === 0) {
      setError("No chapter data available. Please upload a PDF first.");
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

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate slides");
      }

      const data = await res.json();
      setSlidesContent(data.slides_content);
    } catch (err) {
      console.error("Failed to load slides:", err);
      setError(err instanceof Error ? err.message : "Failed to load slides");
    }
    setLoading(false);
  }, [pdfId, chapters]);

  useEffect(() => {
    loadSlides();
  }, [loadSlides]);

  // Generate TTS audio after slides are loaded
  const generateAudio = useCallback(async () => {
    if (!slidesContent || pdfId === "demo" || audioMeta || audioLoading) return;

    setAudioLoading(true);
    try {
      let chaptersData = chapters;
      if (!chaptersData) {
        const stored = sessionStorage.getItem("chapters");
        if (stored) chaptersData = JSON.parse(stored);
      }
      const chapterIndex = chaptersData?.[0]?.index ?? 0;

      const res = await fetch("/api/generate/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdf_id: pdfId,
          chapter_index: chapterIndex,
          slides_content: slidesContent,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAudioMeta(data.audio_meta);
        // Check if any segments actually have audio
        const hasAnyAudio = data.audio_meta?.segments?.some((s: { audio_url: string }) => s.audio_url);
        if (!hasAnyAudio) {
          setAudioError("Audio generated but no audio files were created. Check server logs.");
        }
      } else {
        const errData = await res.json().catch(() => ({ error: "Unknown error" }));
        console.error("[SlidesNarration] TTS failed:", errData);
        setAudioError(`Audio generation failed: ${errData.error || res.statusText}`);
      }
    } catch (err) {
      console.warn("TTS generation failed:", err);
      setAudioError(`Audio generation error: ${err instanceof Error ? err.message : "Unknown"}`);
    }
    setAudioLoading(false);
  }, [slidesContent, pdfId, chapters, audioMeta, audioLoading]);

  useEffect(() => {
    if (slidesContent && !audioMeta) {
      generateAudio();
    }
  }, [slidesContent, audioMeta, generateAudio]);

  // Audio playback for current slide
  const currentAudioSegment = audioMeta?.segments.find((s) => s.slide_index === currentSlideIdx);
  const currentAudioUrl = currentAudioSegment?.audio_url;

  // Play audio for current slide
  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    if (currentAudioUrl && isPlaying) {
      audio.src = currentAudioUrl;
      audio.playbackRate = speed;
      audio.muted = muted;
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [currentAudioUrl, isPlaying, currentSlideIdx]);

  // Update speed/mute/volume on the fly
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.muted = muted;
      audioRef.current.volume = volume;
    }
  }, [speed, muted, volume]);

  // Track narration position based on audio time (or mock it if no audio)
  useEffect(() => {
    const audio = audioRef.current;
    
    // If we have real audio
    if (audio && currentAudioSegment && currentAudioUrl) {
      const onTimeUpdate = () => {
        const currentMs = audio.currentTime * 1000;
        const timestamps = currentAudioSegment.word_timestamps;
        for (let i = timestamps.length - 1; i >= 0; i--) {
          if (currentMs >= timestamps[i].start) {
            setActiveNarrationIdx(i);
            break;
          }
        }
      };

      const onEnded = () => {
        if (currentSlideIdx < totalSlides - 1) {
          autoAdvanceRef.current = true;
          goToSlide(currentSlideIdx + 1);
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
    } 
    
    // Fallback: Simulated playback for demo mode or pre-audio
    if (isPlaying && (!currentAudioSegment || !currentAudioUrl)) {
      const narration = currentSlide?.narration || [];
      if (narration.length === 0) return;
      
      let currentSegIdx = activeNarrationIdx;
      let timeSpentInSeg = 0;
      
      const interval = setInterval(() => {
        timeSpentInSeg += 100 * speed;
        // Check if we exceed current segment duration
        const estimatedDur = (narration[currentSegIdx]?.estimated_duration || 3) * 1000;
        
        if (timeSpentInSeg >= estimatedDur) {
          timeSpentInSeg = 0;
          currentSegIdx++;
          
          if (currentSegIdx < narration.length) {
            setActiveNarrationIdx(currentSegIdx);
          } else {
            // End of slide
            clearInterval(interval);
            if (currentSlideIdx < totalSlides - 1) {
              autoAdvanceRef.current = true;
              goToSlide(currentSlideIdx + 1);
            } else {
              setIsPlaying(false);
            }
          }
        }
      }, 100);
      
      return () => clearInterval(interval);
    }
  }, [currentAudioSegment, currentAudioUrl, currentSlideIdx, totalSlides, isPlaying, speed, activeNarrationIdx, currentSlide]);

  // Navigation
  const goToSlide = (idx: number) => {
    if (idx < 0 || idx >= totalSlides || idx === currentSlideIdx) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentSlideIdx(idx);
      setActiveNarrationIdx(0);
      setIsTransitioning(false);
    }, 200);
  };

  const prevSlide = () => { autoAdvanceRef.current = false; goToSlide(currentSlideIdx - 1); };
  const nextSlide = () => { autoAdvanceRef.current = false; goToSlide(currentSlideIdx + 1); };

  const togglePlay = () => {
    setIsPlaying((p) => !p);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === " ") { e.preventDefault(); togglePlay(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const speeds = [0.75, 1, 1.25, 1.5, 2];
  const cycleSpeed = () => {
    const idx = speeds.indexOf(speed);
    setSpeed(speeds[(idx + 1) % speeds.length]);
  };

  // Loading state
  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--l-text3)" }} />
        <p className="font-medium" style={{ color: "var(--l-text3)" }}>Generating slides...</p>
        <p className="text-xs" style={{ color: "var(--l-text4)" }}>This may take a few seconds</p>
      </div>
    );
  }

  if (error || !slidesContent || !currentSlide) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4">
        <p className="text-red-500 font-medium">{error || "No slides available"}</p>
        <button
          onClick={() => { setLoading(true); setError(null); loadSlides(); }}
          className="px-4 py-2 rounded-lg text-sm font-medium"
          style={{ background: "var(--l-bg-card-solid)", color: "var(--l-text)" }}
        >
          Try Again
        </button>
      </div>
    );
  }

  const narration = currentSlide.narration || [];
  const hasAudio = !!currentAudioUrl;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-6 flex flex-col items-center gap-5 h-full">
      {/* Hidden audio element */}
      <audio ref={audioRef} preload="auto" />

      {/* Top bar */}
      <div className="w-full flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--l-text3)" }}>
          {slidesContent.chapters[0]?.chapter_title}
        </span>
        <div className="flex items-center gap-3">
          {audioLoading && (
            <span className="flex items-center gap-1.5 text-xs text-indigo-500 font-medium">
              <Loader2 className="w-3 h-3 animate-spin" />
              Generating audio...
            </span>
          )}
          {audioError && !audioLoading && (
            <span className="text-xs text-red-500 font-medium max-w-[300px] truncate" title={audioError}>
              {audioError}
            </span>
          )}
          <span className="text-xs font-bold" style={{ color: "var(--l-text3)" }}>
            {currentSlideIdx + 1} / {totalSlides}
          </span>
        </div>
      </div>

      {/* Slide viewer (16:9) */}
      <div className="w-full aspect-video rounded-2xl relative overflow-hidden transition-colors duration-300" style={{ background: "var(--l-slide-bg)", border: "1px solid var(--l-border)", boxShadow: "0 8px 40px rgba(0,0,0,0.15)" }}>
        <AnimatePresence mode="wait">
          <SlideRenderer
            key={currentSlideIdx}
            slide={currentSlide}
            isTransitioning={isTransitioning}
          />
        </AnimatePresence>

        {/* Navigation arrows */}
        <button
          onClick={prevSlide}
          disabled={currentSlideIdx === 0}
          className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 backdrop-blur rounded-full transition-all disabled:opacity-0 disabled:pointer-events-none"
          style={{ background: "var(--l-slide-nav-bg)" }}
        >
          <ChevronLeft className="w-5 h-5" style={{ color: "var(--l-slide-nav-text)" }} />
        </button>
        <button
          onClick={nextSlide}
          disabled={currentSlideIdx === totalSlides - 1}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 backdrop-blur rounded-full transition-all disabled:opacity-0 disabled:pointer-events-none"
          style={{ background: "var(--l-slide-nav-bg)" }}
        >
          <ChevronRight className="w-5 h-5" style={{ color: "var(--l-slide-nav-text)" }} />
        </button>

        {/* Slide progress dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {allSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === currentSlideIdx ? "w-6 bg-indigo-500" : "w-1.5 bg-white/10 hover:bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Narration panel */}
      <div className="w-full rounded-2xl p-5 transition-colors duration-300" style={{ background: "var(--l-bg-card)", border: "1px solid var(--l-border)" }}>
        <div className="flex items-start gap-4">
          {/* Narration text */}
          <div className="flex-1 space-y-2">
            {narration.map((seg, i) => (
              <motion.p
                key={seg.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => setActiveNarrationIdx(i)}
                className={`text-sm md:text-base leading-relaxed cursor-pointer rounded-lg px-2 py-1 -mx-2 transition-all ${
                  i === activeNarrationIdx
                    ? "font-medium rounded-lg px-2 py-1 -mx-2"
                    : "rounded-lg px-2 py-1 -mx-2"
                }`}
                style={{
                  color: i === activeNarrationIdx ? "var(--l-text)" : "var(--l-text3)",
                  background: i === activeNarrationIdx ? "var(--l-bg-card)" : undefined,
                }}
              >
                {seg.text}
              </motion.p>
            ))}
          </div>
        </div>
      </div>

      {/* Audio player bar */}
      <div className="w-full flex items-center gap-3 px-2">
        <button
          onClick={togglePlay}
          disabled={!hasAudio && pdfId !== "demo"}
          className="p-2 rounded-full transition-all"
          style={{ color: hasAudio || pdfId === "demo" ? "var(--l-text)" : "var(--l-text4)" }}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>

        <div
          className="flex-1 h-1.5 rounded-full overflow-hidden cursor-pointer relative"
          style={{ background: "var(--l-progress-track)" }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const targetSlide = Math.min(totalSlides - 1, Math.floor(pct * totalSlides));
            goToSlide(targetSlide);
          }}
        >
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${((currentSlideIdx + 1) / totalSlides) * 100}%` }}
          />
        </div>

        <button
          onClick={cycleSpeed}
          className="text-xs font-bold px-2.5 py-1 rounded-full transition-colors"
          style={{ color: "var(--l-text3)", background: "var(--l-bg-card)" }}
        >
          {speed}x
        </button>

        <button
          onClick={() => {
            if (muted) { setMuted(false); if (volume === 0) setVolume(0.5); }
            else setMuted(true);
          }}
          className="p-1.5" style={{ color: "var(--l-text3)" }}
        >
          {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setVolume(v);
            if (v > 0) setMuted(false);
          }}
          className="w-20 h-1 accent-indigo-500 cursor-pointer"
        />

        <span className="text-xs font-medium tabular-nums" style={{ color: "var(--l-text3)" }}>
          {formatDuration(allSlides.slice(0, currentSlideIdx + 1).reduce((s, sl) => s + sl.estimated_duration, 0))}
          {" / "}
          {formatDuration(allSlides.reduce((s, sl) => s + sl.estimated_duration, 0))}
        </span>
      </div>
    </div>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ── Demo data ──────────────────────────────────────────────

const DEMO_SLIDES: SlidesNarrationContent = {
  title: "Economic Systems",
  total_slides: 6,
  chapters: [
    {
      chapter_index: 0,
      chapter_title: "Introduction to Economic Systems",
      slides: [
        {
          slide_index: 0,
          visual: { headline: "Economic Systems", bullets: ["How societies organize their resources"], layout: "title", image_suggestion: "World map with trade routes", accent_color: "#FF6B35", icon_suggestion: "🌍" },
          narration: [
            { id: "s0-n0", text: "Welcome to our lesson on Economic Systems.", estimated_duration: 2.5 },
            { id: "s0-n1", text: "Every society in history has had to answer three basic questions.", estimated_duration: 3.5 },
            { id: "s0-n2", text: "What to produce, how to produce it, and who gets what.", estimated_duration: 3.0 },
          ],
          estimated_duration: 9,
        },
        {
          slide_index: 1,
          visual: { headline: "The Three Big Questions", bullets: ["What goods and services should we produce?", "How should we produce them?", "Who gets to consume them?"], layout: "bullets", image_suggestion: "Question marks", accent_color: "#2563EB", icon_suggestion: "❓" },
          narration: [
            { id: "s1-n0", text: "Think of it like running a pizza shop.", estimated_duration: 2.5 },
            { id: "s1-n1", text: "You need to decide what toppings to offer, how many ovens to buy, and who gets to eat.", estimated_duration: 4.0 },
            { id: "s1-n2", text: "Nations face the exact same dilemma, just on a massive scale.", estimated_duration: 3.5 },
          ],
          estimated_duration: 10,
        },
        {
          slide_index: 2,
          visual: { headline: "Traditional vs Market", bullets: ["Customs and habits", "Slow to change", "Family-centered", "Supply and demand", "Innovation-driven", "Individual choice"], layout: "comparison", image_suggestion: "Ancient village vs modern city", accent_color: "#059669", icon_suggestion: "⚖️" },
          narration: [
            { id: "s2-n0", text: "Let us compare two opposite approaches.", estimated_duration: 2.5 },
            { id: "s2-n1", text: "A traditional economy is like a family recipe passed down for generations.", estimated_duration: 3.5 },
            { id: "s2-n2", text: "A market economy is like a competitive cooking show where the audience votes.", estimated_duration: 4.0 },
          ],
          estimated_duration: 10,
        },
        {
          slide_index: 3,
          visual: { headline: "The government decides everything.", bullets: ["— Command Economy in a nutshell"], layout: "quote", image_suggestion: "Government building", accent_color: "#7C3AED", icon_suggestion: "🏛️" },
          narration: [
            { id: "s3-n0", text: "In a command economy, the government calls all the shots.", estimated_duration: 3.0 },
            { id: "s3-n1", text: "It decides what factories produce, how much workers earn, and what prices to set.", estimated_duration: 4.0 },
            { id: "s3-n2", text: "Think of it like a strict coach who controls every play on the field.", estimated_duration: 3.5 },
          ],
          estimated_duration: 10.5,
        },
        {
          slide_index: 4,
          visual: { headline: "Mixed Economy", bullets: ["Most modern countries use this approach", "Private businesses operate freely, but the government sets rules", "Example: healthcare, education, defense are government-run"], layout: "bullets", image_suggestion: "Balance scale", accent_color: "#D97706", icon_suggestion: "🔄" },
          narration: [
            { id: "s4-n0", text: "Here is the reality: most countries today do not use just one system.", estimated_duration: 3.5 },
            { id: "s4-n1", text: "They mix elements of market and command economies.", estimated_duration: 3.0 },
            { id: "s4-n2", text: "The United States, for example, has free markets but also public schools and social security.", estimated_duration: 4.5 },
          ],
          estimated_duration: 11,
        },
        {
          slide_index: 5,
          visual: { headline: "Key Takeaways", bullets: ["Economic systems answer what, how, and for whom to produce", "Three main types: traditional, command, and market", "Most nations today use a mixed economy", "Each system has trade-offs between freedom and equality"], layout: "summary", image_suggestion: "Checklist", accent_color: "#10B981", icon_suggestion: "✅" },
          narration: [
            { id: "s5-n0", text: "Let us recap what we have covered.", estimated_duration: 2.0 },
            { id: "s5-n1", text: "Every economy must decide what to produce, how, and for whom.", estimated_duration: 3.5 },
            { id: "s5-n2", text: "There is no perfect system, each comes with its own trade-offs.", estimated_duration: 3.0 },
            { id: "s5-n3", text: "Understanding these basics will help you make sense of the news and policy debates.", estimated_duration: 4.0 },
          ],
          estimated_duration: 12.5,
        },
      ],
    },
  ],
};
