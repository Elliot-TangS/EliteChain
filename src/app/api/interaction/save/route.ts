import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { XP } from "@/lib/xp";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId, pageId, sectionId, gameType, responseData, score } = await request.json();
    if (!pdfId || !pageId || !sectionId || !gameType) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const supabase = createAdminClient();

    const { error } = await supabase
      .from("interaction_responses")
      .upsert(
        {
          user_id: userId,
          pdf_id: pdfId,
          page_id: pageId,
          section_id: sectionId,
          game_type: gameType,
          response_data: responseData || {},
          score: score ?? null,
          completed: true,
        },
        { onConflict: "user_id,pdf_id,page_id,game_type" }
      );

    if (error) {
      console.error("Interaction save error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update daily streak (fire-and-forget, ignore errors)
    const today = new Date().toISOString().split("T")[0];
    try {
      await supabase
        .from("learning_streaks")
        .upsert(
          { user_id: userId, activity_date: today, interactions_completed: 1, xp_earned: XP.INTERACTION_COMPLETE },
          { onConflict: "user_id,activity_date" }
        );
    } catch {
      // Streak update is non-critical
    }

    return NextResponse.json({ success: true, xp: XP.INTERACTION_COMPLETE });
  } catch (err) {
    console.error("Interaction save error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
