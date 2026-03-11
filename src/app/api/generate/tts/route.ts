import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  generateTTSAudio,
  pcmToWav,
  pcmDurationMs,
  getVoiceForLevel,
  buildNarrationStyle,
} from "@/lib/tts";
import type { SlidesNarrationContent, Slide } from "@/types/slides-narration";
import type { AudioMeta, AudioSegment } from "@/types/slides-narration";

export const maxDuration = 120;

const AUDIO_BUCKET = "audio";

async function processSlide(
  slide: Slide,
  voiceName: string,
  stylePrompt: string,
  userId: string,
  pdfId: string,
  supabase: ReturnType<typeof createAdminClient>
): Promise<AudioSegment> {
  const fullText = slide.narration.map((n) => n.text).join(" ");

  if (!fullText.trim()) {
    return { slide_index: slide.slide_index, audio_url: "", duration: 0, word_timestamps: [] };
  }

  console.log(`[TTS] Generating slide ${slide.slide_index}: "${fullText.slice(0, 60)}..."`);
  const startTime = Date.now();

  const pcmData = await generateTTSAudio(fullText, voiceName, stylePrompt);
  const wavData = pcmToWav(pcmData);
  const durationMs = pcmDurationMs(pcmData);

  console.log(`[TTS] Slide ${slide.slide_index} audio generated in ${Date.now() - startTime}ms (${Math.round(durationMs)}ms audio)`);

  // Upload to Supabase Storage (dedicated audio bucket)
  const fileName = `${userId}/${pdfId}/slides/slide-${slide.slide_index}.wav`;
  const { error: uploadError } = await supabase.storage
    .from(AUDIO_BUCKET)
    .upload(fileName, wavData, { contentType: "audio/wav", upsert: true });

  if (uploadError) {
    console.warn(`[TTS] Upload failed for slide ${slide.slide_index}:`, uploadError.message);
    return { slide_index: slide.slide_index, audio_url: "", duration: 0, word_timestamps: [] };
  }

  // Generate a signed URL (valid for 7 days)
  const { data: urlData } = await supabase.storage
    .from(AUDIO_BUCKET)
    .createSignedUrl(fileName, 60 * 60 * 24 * 7);

  const audioUrl = urlData?.signedUrl || "";

  // Estimate per-segment timestamps
  const totalEstDuration = slide.narration.reduce((s, n) => s + n.estimated_duration, 0);
  const wordTimestamps: AudioSegment["word_timestamps"] = [];
  let segOffset = 0;

  for (const seg of slide.narration) {
    const ratio = totalEstDuration > 0 ? seg.estimated_duration / totalEstDuration : 1 / slide.narration.length;
    const segDuration = durationMs * ratio;
    wordTimestamps.push({
      segment_id: seg.id,
      start: Math.round(segOffset),
      end: Math.round(segOffset + segDuration),
    });
    segOffset += segDuration;
  }

  return {
    slide_index: slide.slide_index,
    audio_url: audioUrl,
    duration: Math.round(durationMs),
    word_timestamps: wordTimestamps,
  };
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { pdf_id, chapter_index, slides_content } = body as {
      pdf_id: string;
      chapter_index: number;
      slides_content: SlidesNarrationContent;
    };

    if (!slides_content?.chapters?.length) {
      return NextResponse.json({ error: "No slides content provided" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Check cache
    const { data: existing } = await supabase
      .from("generated_content")
      .select("content")
      .eq("pdf_id", pdf_id)
      .eq("content_type", "slides_audio")
      .eq("chapter_index", chapter_index)
      .single();

    if (existing?.content?.audio_meta) {
      const cachedMeta: AudioMeta = existing.content.audio_meta;
      const hasEmptyUrls = cachedMeta.segments.some(seg => !seg.audio_url || seg.audio_url.trim() === "");
      
      if (!hasEmptyUrls) {
        console.log("[TTS] Cache hit, re-signing URLs for existing audio...");
        
        const segmentsWithSignedUrls = await Promise.all(
          cachedMeta.segments.map(async (seg) => {
            if (!seg.audio_url) return seg;
            // Canonical path in the audio bucket
            const filePath = `${userId}/${pdf_id}/slides/slide-${seg.slide_index}.wav`;

            const { data: urlData } = await supabase.storage
              .from(AUDIO_BUCKET)
              .createSignedUrl(filePath, 60 * 60 * 24 * 7);

            console.log(`[TTS Cache] Seg ${seg.slide_index}: Signed URL: ${urlData?.signedUrl ? "Created" : "Failed"}`);

            return {
              ...seg,
              audio_url: urlData?.signedUrl || seg.audio_url,
            };
          })
        );

        return NextResponse.json({
          success: true,
          audio_meta: { ...cachedMeta, segments: segmentsWithSignedUrls },
          cached: true,
        });
      }
    }

    // Fetch KYS for voice
    const { data: kys } = await supabase
      .from("kys_profiles")
      .select("education_level")
      .eq("user_id", userId)
      .single();

    const educationLevel = kys?.education_level || "high";
    const voiceName = getVoiceForLevel(educationLevel);
    const stylePrompt = buildNarrationStyle(educationLevel);

    const chapter = slides_content.chapters[0];
    console.log(`[TTS] Starting generation for ${chapter.slides.length} slides, voice: ${voiceName}`);

    // Process slides in parallel batches of 3
    const BATCH_SIZE = 3;
    const audioSegments: AudioSegment[] = new Array(chapter.slides.length);

    for (let i = 0; i < chapter.slides.length; i += BATCH_SIZE) {
      const batch = chapter.slides.slice(i, i + BATCH_SIZE);
      console.log(`[TTS] Processing batch ${Math.floor(i / BATCH_SIZE) + 1} (slides ${i}-${i + batch.length - 1})`);

      const results = await Promise.allSettled(
        batch.map((slide) => processSlide(slide, voiceName, stylePrompt, userId, pdf_id, supabase))
      );

      results.forEach((result, batchIdx) => {
        const slideIdx = i + batchIdx;
        if (result.status === "fulfilled") {
          audioSegments[slideIdx] = result.value;
        } else {
          console.error(`[TTS] Slide ${slideIdx} failed:`, result.reason);
          audioSegments[slideIdx] = {
            slide_index: chapter.slides[slideIdx].slide_index,
            audio_url: "",
            duration: 0,
            word_timestamps: [],
          };
        }
      });
    }

    // Build global timestamps (offset each slide)
    let globalOffset = 0;
    for (const seg of audioSegments) {
      seg.word_timestamps = seg.word_timestamps.map((wt) => ({
        ...wt,
        start: wt.start + globalOffset,
        end: wt.end + globalOffset,
      }));
      globalOffset += seg.duration;
    }

    const audioMeta: AudioMeta = {
      segments: audioSegments,
      full_audio_url: "",
      full_duration: audioSegments.reduce((s, seg) => s + seg.duration, 0),
    };

    console.log(`[TTS] Complete! Total duration: ${Math.round(audioMeta.full_duration / 1000)}s`);

    // Save to Supabase
    await supabase.from("generated_content").upsert({
      pdf_id,
      user_id: userId,
      content_type: "slides_audio",
      chapter_index,
      content: {
        audio_meta: audioMeta,
        voice: voiceName,
        generated_at: new Date().toISOString(),
      },
      status: "completed",
    }, { onConflict: 'pdf_id,content_type,chapter_index' });

    return NextResponse.json({
      success: true,
      audio_meta: audioMeta,
      cached: false,
    });
  } catch (error) {
    console.error("[TTS] Generation error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate audio";
    console.error("[TTS] Full error details:", JSON.stringify(error, Object.getOwnPropertyNames(error as object)));
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
