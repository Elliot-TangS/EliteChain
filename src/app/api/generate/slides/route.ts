import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { geminiGenerateJSON } from "@/lib/gemini";
import { SLIDES_SYSTEM_PROMPT, buildSlidesPrompt } from "@/lib/prompts";
import type { SlidesNarrationContent } from "@/types/slides-narration";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { pdf_id, chapter_index, chapter_text, chapter_title } = body;

    if (!chapter_text || chapter_text.length < 20) {
      return NextResponse.json(
        { error: "Chapter text is too short or missing" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // 1. Check cache
    const { data: existing } = await supabase
      .from("generated_content")
      .select("content, kys_snapshot")
      .eq("pdf_id", pdf_id)
      .eq("content_type", "slides_narration")
      .eq("chapter_index", chapter_index)
      .single();

    // 2. Fetch current KYS
    const { data: kys } = await supabase
      .from("kys_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    const kysProfile = kys || {
      education_level: "high",
      learning_goal: "class_study",
      interests: ["technology", "gaming"],
    };

    // 3. Fetch prior_knowledge
    const { data: pdfRecord } = await supabase
      .from("pdf_uploads")
      .select("prior_knowledge")
      .eq("id", pdf_id)
      .single();

    const priorKnowledge = pdfRecord?.prior_knowledge || "brand_new";

    // 4. Check cache validity
    if (existing?.content) {
      const snapshot = existing.kys_snapshot;
      if (
        snapshot &&
        snapshot.education_level === kysProfile.education_level &&
        snapshot.learning_goal === kysProfile.learning_goal
      ) {
        return NextResponse.json({
          success: true,
          slides_content: existing.content.slides_content || existing.content,
          cached: true,
        });
      }
    }

    // 5. Build prompt & call Gemini
    const userPrompt = buildSlidesPrompt(
      chapter_text,
      chapter_title || `Chapter ${chapter_index + 1}`,
      chapter_index,
      {
        education_level: kysProfile.education_level,
        learning_goal: kysProfile.learning_goal,
        interests: kysProfile.interests || [],
        prior_knowledge: priorKnowledge,
      },
      priorKnowledge
    );

    const result = await geminiGenerateJSON(SLIDES_SYSTEM_PROMPT, userPrompt);
    const slidesContent = result as SlidesNarrationContent;

    // 6. Validate
    if (!slidesContent.chapters || !slidesContent.chapters.length) {
      throw new Error("Gemini output missing chapters array");
    }

    const chapter = slidesContent.chapters[0];
    if (!chapter.slides || !chapter.slides.length) {
      throw new Error("Gemini output has no slides");
    }

    // Ensure slide_index is set
    chapter.slides.forEach((slide, i) => {
      if (slide.slide_index === undefined) slide.slide_index = i;
    });

    // Set total_slides if missing
    if (!slidesContent.total_slides) {
      slidesContent.total_slides = chapter.slides.length;
    }

    // 7. Save to Supabase
    const contentPayload = {
      pdf_id,
      user_id: userId,
      content_type: "slides_narration",
      chapter_index,
      content: {
        slides_content: slidesContent,
        generated_at: new Date().toISOString(),
        model: "gemini-3-flash-preview",
      },
      kys_snapshot: {
        education_level: kysProfile.education_level,
        learning_goal: kysProfile.learning_goal,
        interests: kysProfile.interests || [],
      },
      status: "completed",
    };

    if (existing) {
      await supabase
        .from("generated_content")
        .update(contentPayload)
        .eq("pdf_id", pdf_id)
        .eq("content_type", "slides_narration")
        .eq("chapter_index", chapter_index);
    } else {
      await supabase.from("generated_content").insert(contentPayload);
    }

    return NextResponse.json({
      success: true,
      slides_content: slidesContent,
      cached: false,
    });
  } catch (error) {
    console.error("Slides generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate slides",
      },
      { status: 500 }
    );
  }
}
