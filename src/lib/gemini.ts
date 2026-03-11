import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Call Gemini with JSON mode and defensive parsing.
 * Retries once on parse failure with a stricter prompt.
 */
export async function geminiGenerateJSON(
  systemPrompt: string,
  userPrompt: string,
  maxRetries = 2
): Promise<unknown> {
  const model = genAI.getGenerativeModel({
    model: "gemini-3-flash-preview",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.7,
      maxOutputTokens: 8192,
    },
    systemInstruction: systemPrompt,
  });

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const prompt =
        attempt === 0
          ? userPrompt
          : userPrompt +
            "\n\n⚠️ IMPORTANT: Your previous response was not valid JSON. Output ONLY valid JSON with no markdown wrapping, no comments, and no extra text.";

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      return parseJSONSafe(text);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);

      // Handle 429 rate limit — wait and retry with exponential backoff
      if (errorMsg.includes("429") || errorMsg.includes("Too Many Requests") || errorMsg.includes("quota")) {
        const backoffMs = Math.min(5000 * Math.pow(2, attempt), 60000); // 5s → 10s → 20s, max 60s
        console.warn(`Gemini 429 rate limit hit. Waiting ${backoffMs / 1000}s before retry (attempt ${attempt + 1}/${maxRetries})...`);
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        continue;
      }

      if (attempt === maxRetries) throw err;
      console.warn(`Gemini failed (attempt ${attempt + 1}), retrying...`, errorMsg);
    }
  }

  throw new Error("Gemini generation failed after all retries");
}

/**
 * Defensive JSON parsing:
 * 1. Try direct parse
 * 2. Strip markdown fences and try again
 * 3. Extract first { ... } block and try
 */
function parseJSONSafe(text: string): unknown {
  // Attempt 1: direct parse
  try {
    return JSON.parse(text);
  } catch {
    // continue
  }

  // Attempt 2: strip markdown code fences
  const stripped = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  try {
    return JSON.parse(stripped);
  } catch {
    // continue
  }

  // Attempt 3: extract first JSON object/array
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1));
    } catch {
      // continue
    }
  }

  // Attempt 4: try array
  const firstBracket = text.indexOf("[");
  const lastBracket = text.lastIndexOf("]");
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    try {
      return JSON.parse(text.slice(firstBracket, lastBracket + 1));
    } catch {
      // continue
    }
  }

  throw new Error(`Failed to parse Gemini response as JSON. Raw: ${text.slice(0, 200)}...`);
}
