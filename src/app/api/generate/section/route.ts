import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { geminiGenerateJSON } from "@/lib/gemini";
import { SYSTEM_PROMPT, buildSectionPrompt, formatTrendingContextForPrompt } from "@/lib/prompts";
import { fetchTrendingContextServer } from "@/lib/search-context";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { pdf_id, chapter_index, chapter_text } = body;

    if (!chapter_text || chapter_text.length < 20) {
      return NextResponse.json(
        { error: "Chapter text is too short or missing" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // 1. Check cache: see if this section was already generated
    const { data: existing } = await supabase
      .from("generated_content")
      .select("content, kys_snapshot")
      .eq("pdf_id", pdf_id)
      .eq("content_type", "immersive_text")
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

    // 3. Fetch prior_knowledge from pdf_uploads
    const { data: pdfRecord } = await supabase
      .from("pdf_uploads")
      .select("prior_knowledge")
      .eq("id", pdf_id)
      .single();

    const priorKnowledge = pdfRecord?.prior_knowledge || "brand_new";

    // 4. Check if cache is still valid (KYS hasn't changed)
    if (existing?.content) {
      const snapshot = existing.kys_snapshot;
      if (
        snapshot &&
        snapshot.education_level === kysProfile.education_level &&
        snapshot.learning_goal === kysProfile.learning_goal
      ) {
        // Cache hit — return directly
        return NextResponse.json({
          success: true,
          section: existing.content.section || existing.content,
          cached: true,
        });
      }
      // KYS changed — will regenerate below
    }

    // 5. Fetch trending context (non-blocking, graceful fallback)
    let trendingContext = "";
    try {
      const trending = await fetchTrendingContextServer(kysProfile.interests || []);
      if (trending.length) {
        trendingContext = formatTrendingContextForPrompt(trending);
      }
    } catch {
      // Trending context is optional — continue without it
    }

    // 6. Build prompt & call Gemini
    const userPrompt = buildSectionPrompt(
      chapter_text,
      {
        education_level: kysProfile.education_level,
        learning_goal: kysProfile.learning_goal,
        interests: kysProfile.interests || [],
        prior_knowledge: priorKnowledge,
      },
      priorKnowledge,
      undefined,
      trendingContext
    );

    const result = await geminiGenerateJSON(SYSTEM_PROMPT, userPrompt);

    // 6. Validate the result has required fields
    const section = result as Record<string, unknown>;
    if (!section.title || !section.blocks) {
      throw new Error("Gemini output missing required fields (title or blocks)");
    }

    // Ensure id is set
    if (!section.id) {
      section.id = `ch-${chapter_index}`;
    }

    // Ensure end_quiz exists
    if (!section.end_quiz) {
      section.end_quiz = { title: "Chapter Check ✓", questions: [] };
    }
    if (!section.mini_games) {
      section.mini_games = [];
    }
    if (!section.learning_objectives) {
      section.learning_objectives = [];
    }

    // 7. Save to Supabase (upsert)
    const contentPayload = {
      pdf_id,
      user_id: userId,
      content_type: "immersive_text",
      chapter_index: chapter_index,
      content: {
        section,
        generated_at: new Date().toISOString(),
        model: "gemini-2.0-flash",
      },
      kys_snapshot: {
        education_level: kysProfile.education_level,
        learning_goal: kysProfile.learning_goal,
        interests: kysProfile.interests || [],
      },
      status: "completed",
    };

    // Try upsert (update if exists, insert if not)
    if (existing) {
      await supabase
        .from("generated_content")
        .update(contentPayload)
        .eq("pdf_id", pdf_id)
        .eq("content_type", "immersive_text")
        .eq("chapter_index", chapter_index);
    } else {
      await supabase.from("generated_content").insert(contentPayload);
    }

    return NextResponse.json({
      success: true,
      section,
      cached: false,
    });
  } catch (error) {
    console.error("Section generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate section",
      },
      { status: 500 }
    );
  }
}
