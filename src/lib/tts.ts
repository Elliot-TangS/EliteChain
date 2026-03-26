// Dedicated TTS model — gemini-2.5-flash-preview-tts
// Docs: https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-preview-tts
const TTS_MODEL = "gemini-2.5-flash-preview-tts";

// Voice options mapped to teaching styles
const VOICE_MAP: Record<string, string> = {
  // Warm, engaging teacher voices
  default: "Kore",           // Firm — good default teacher
  friendly: "Achird",        // Friendly
  warm: "Sulafat",           // Warm
  upbeat: "Puck",            // Upbeat — good for younger audiences
  calm: "Vindemiatrix",      // Gentle
  informative: "Charon",     // Informative — good for lectures
  casual: "Zubenelgenubi",   // Casual
  mature: "Gacrux",          // Mature — good for professional
};

// Map education level to voice
export function getVoiceForLevel(level: string): string {
  switch (level) {
    case "elementary":
      return VOICE_MAP.upbeat;
    case "middle":
      return VOICE_MAP.friendly;
    case "high":
      return VOICE_MAP.warm;
    case "college":
      return VOICE_MAP.informative;
    case "professional":
      return VOICE_MAP.mature;
    default:
      return VOICE_MAP.default;
  }
}

export async function generateTTSAudio(
  text: string,
  voiceName: string = "Aoede",
  style?: string
): Promise<Buffer> {
  const prompt = style ? `${style}\n\n${text}` : text;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceName,
                },
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[TTS API Error] Status: ${response.status}`, errorText);
      throw new Error(`TTS API failed: ${response.statusText}`);
    }

    const data = await response.json();
    const part = data.candidates?.[0]?.content?.parts?.[0];

    if (!part || !part.inlineData || !part.inlineData.data) {
      console.error("[TTS API Error] Invalid response structure:", JSON.stringify(data).slice(0, 500));
      throw new Error("No audio data in TTS response");
    }

    // The API returns base64-encoded PCM data
    return Buffer.from(part.inlineData.data, "base64");
  } catch (err) {
    console.error(`[TTS Generation Error] text="${text.slice(0, 50)}..."`, err);
    throw err;
  }
}

/**
 * Convert raw PCM data to a WAV buffer (for storage/playback).
 * PCM format: 24kHz, 16-bit, mono (as returned by Gemini TTS).
 */
export function pcmToWav(pcmData: Buffer): Buffer {
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmData.length;
  const headerSize = 44;

  const wav = Buffer.alloc(headerSize + dataSize);

  // RIFF header
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write("WAVE", 8);

  // fmt chunk
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);           // chunk size
  wav.writeUInt16LE(1, 20);            // PCM format
  wav.writeUInt16LE(numChannels, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(byteRate, 28);
  wav.writeUInt16LE(blockAlign, 32);
  wav.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  wav.write("data", 36);
  wav.writeUInt32LE(dataSize, 40);
  pcmData.copy(wav, 44);

  return wav;
}

/**
 * Calculate duration in milliseconds from PCM data.
 * 24kHz, 16-bit mono = 48000 bytes per second.
 */
export function pcmDurationMs(pcmData: Buffer): number {
  const bytesPerSecond = 24000 * 2; // 24kHz * 16-bit (2 bytes)
  return (pcmData.length / bytesPerSecond) * 1000;
}

/**
 * Build a narration style prompt based on education level.
 */
export function buildNarrationStyle(educationLevel: string): string {
  switch (educationLevel) {
    case "elementary":
      return "Say this in a cheerful, encouraging tone, like a friendly teacher talking to young children. Speak slowly and clearly:";
    case "middle":
      return "Say this in an upbeat, engaging tone, like a cool YouTube educator talking to teenagers. Natural pace:";
    case "high":
      return "Say this in a clear, warm teaching voice. Well-paced and articulate:";
    case "college":
      return "Say this in a confident, informative tone, like a TED speaker. Measured pace with emphasis on key concepts:";
    case "professional":
      return "Say this in a polished, concise professional tone. Direct and authoritative:";
    default:
      return "Say this in a clear, engaging teaching voice:";
  }
}
