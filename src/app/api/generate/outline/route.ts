import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { geminiGenerateJSON } from "@/lib/gemini";
import { buildOutlinePrompt, SYSTEM_PROMPT } from "@/lib/prompts";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { extracted_text } = body;

    if (!extracted_text || extracted_text.length < 50) {
      return NextResponse.json(
        { error: "Extracted text is too short or missing" },
        { status: 400 }
      );
    }

    // Truncate very long texts to avoid exceeding token limits
    const maxChars = 50000; // ~12k tokens
    const truncatedText =
      extracted_text.length > maxChars
        ? extracted_text.slice(0, maxChars) + "\n\n[... text truncated ...]"
        : extracted_text;

    // Call Gemini to extract chapter structure
    const outlinePrompt = buildOutlinePrompt(truncatedText);
    const result = await geminiGenerateJSON(SYSTEM_PROMPT, outlinePrompt);

    // Validate: should be an array of { title, text }
    const chapters = Array.isArray(result) ? result : [];

    if (chapters.length === 0) {
      return NextResponse.json(
        { error: "Gemini returned no chapters" },
        { status: 500 }
      );
    }

    // Format the response with index
    const formattedChapters = chapters.map(
      (ch: { title?: string; text?: string }, i: number) => ({
        index: i,
        title: ch.title || `Chapter ${i + 1}`,
        text: ch.text || "",
      })
    );

    return NextResponse.json({
      success: true,
      chapters: formattedChapters,
    });
  } catch (error) {
    console.error("Outline generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate outline",
      },
      { status: 500 }
    );
  }
}
