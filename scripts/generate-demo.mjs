/**
 * Generate demo slides + TTS audio from the MIT economics PDF.
 * Run: node scripts/generate-demo.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// Load env
const envPath = path.join(ROOT, ".env.local");
const envContent = fs.readFileSync(envPath, "utf-8");
const env = {};
for (const line of envContent.split("\n")) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1].trim()] = m[2].trim();
}

const GEMINI_API_KEY = env.GEMINI_API_KEY;
const TTS_MODEL = "gemini-2.5-flash-preview-tts";
const TEXT_MODEL = "gemini-3-flash-preview";

// ── 1. Extract text from PDF using pdfjs-dist ──
async function extractText() {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const pdfPath = path.join(ROOT, "ea3bcd71f39e10c87e85e0d1418965ba_MIT14_581S13_classnotes1.pdf");
  const buf = new Uint8Array(fs.readFileSync(pdfPath));
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;

  const pages = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    pages.push(tc.items.map(item => ("str" in item ? item.str : "")).join(" "));
  }
  return pages.join("\n\n").slice(0, 5000);
}

// ── 2. Generate slides JSON via Gemini ──
async function generateSlides(chapterText) {
  const prompt = `You are an expert educational slide designer. Convert this economics lecture text into a presentation script.

Output a JSON object with this exact structure (no markdown, no comments):
{
  "title": "Presentation title",
  "total_slides": 8,
  "chapters": [{
    "chapter_index": 0,
    "chapter_title": "Chapter title",
    "slides": [
      {
        "slide_index": 0,
        "visual": {
          "headline": "Slide headline (3-8 words)",
          "bullets": ["Point 1", "Point 2"],
          "layout": "title",
          "image_suggestion": "description",
          "accent_color": "#6366F1",
          "icon_suggestion": "📊"
        },
        "narration": [
          { "id": "s0-n0", "text": "Narration sentence 1.", "estimated_duration": 3.5 },
          { "id": "s0-n1", "text": "Narration sentence 2.", "estimated_duration": 4.0 }
        ],
        "estimated_duration": 7.5
      }
    ]
  }]
}

Rules:
- Generate 8 slides
- First slide: "title" layout, last slide: "summary" layout
- Middle slides: mix of bullets, comparison, quote
- Each slide has 3-4 narration segments (one sentence each, 15-25 words)
- Narration should be conversational, like a teacher explaining to college students
- Use accent_color from this palette: #6366F1, #8B5CF6, #06B6D4, #10B981, #F59E0B, #EF4444
- Language: English
- Content must be based on the source text below

Source text:
---
${chapterText}
---`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TEXT_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    console.error("Gemini response:", JSON.stringify(data).slice(0, 1000));
    throw new Error("No slides output from Gemini");
  }
  return JSON.parse(text);
}

// ── 3. Generate TTS for each slide ──
async function generateTTS(text, voiceName = "Charon") {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Say this in a clear, engaging teaching voice:\n\n${text}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
        },
      }),
    }
  );

  const data = await res.json();
  const part = data.candidates?.[0]?.content?.parts?.[0];
  if (!part?.inlineData?.data) throw new Error("No audio data");
  return Buffer.from(part.inlineData.data, "base64");
}

function pcmToWav(pcm) {
  const sr = 24000, ch = 1, bps = 16;
  const byteRate = sr * ch * (bps / 8);
  const blockAlign = ch * (bps / 8);
  const wav = Buffer.alloc(44 + pcm.length);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + pcm.length, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(ch, 22);
  wav.writeUInt32LE(sr, 24);
  wav.writeUInt32LE(byteRate, 28);
  wav.writeUInt16LE(blockAlign, 32);
  wav.writeUInt16LE(bps, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(pcm.length, 40);
  pcm.copy(wav, 44);
  return wav;
}

// ── Main ──
async function main() {
  console.log("1. Extracting text from PDF...");
  const text = await extractText();
  console.log(`   Extracted ${text.length} chars`);

  console.log("2. Generating slides via Gemini...");
  const slides = await generateSlides(text);
  console.log(`   Generated ${slides.chapters[0].slides.length} slides`);

  // Save slides JSON
  const outDir = path.join(ROOT, "public", "demo-audio");
  fs.writeFileSync(path.join(outDir, "slides.json"), JSON.stringify(slides, null, 2));
  console.log("   Saved slides.json");

  // Generate audio for each slide
  const chapter = slides.chapters[0];
  const audioSegments = [];

  for (const slide of chapter.slides) {
    const fullText = slide.narration.map((n) => n.text).join(" ");
    console.log(`3. TTS slide ${slide.slide_index}: "${fullText.slice(0, 50)}..."`);

    try {
      const pcm = await generateTTS(fullText);
      const wav = pcmToWav(pcm);
      const durationMs = (pcm.length / (24000 * 2)) * 1000;

      const fileName = `slide-${slide.slide_index}.wav`;
      fs.writeFileSync(path.join(outDir, fileName), wav);

      // Build timestamps
      const totalEst = slide.narration.reduce((s, n) => s + n.estimated_duration, 0);
      const timestamps = [];
      let offset = 0;
      for (const seg of slide.narration) {
        const ratio = totalEst > 0 ? seg.estimated_duration / totalEst : 1 / slide.narration.length;
        const segDur = durationMs * ratio;
        timestamps.push({ segment_id: seg.id, start: Math.round(offset), end: Math.round(offset + segDur) });
        offset += segDur;
      }

      audioSegments.push({
        slide_index: slide.slide_index,
        audio_url: `/demo-audio/${fileName}`,
        duration: Math.round(durationMs),
        word_timestamps: timestamps,
      });

      console.log(`   Saved ${fileName} (${Math.round(durationMs / 1000)}s)`);
    } catch (err) {
      console.error(`   Failed slide ${slide.slide_index}:`, err.message);
      audioSegments.push({ slide_index: slide.slide_index, audio_url: "", duration: 0, word_timestamps: [] });
    }
  }

  // Save audio meta
  const audioMeta = {
    segments: audioSegments,
    full_audio_url: "",
    full_duration: audioSegments.reduce((s, seg) => s + seg.duration, 0),
  };
  fs.writeFileSync(path.join(outDir, "audio-meta.json"), JSON.stringify(audioMeta, null, 2));
  console.log(`\nDone! Total audio: ${Math.round(audioMeta.full_duration / 1000)}s`);
  console.log("Files saved to public/demo-audio/");
}

main().catch(console.error);
