import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { XP } from "@/lib/xp";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId, pageId, sectionId, timeSpent } = await request.json();
    if (!pdfId || !pageId || !sectionId) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Upsert page completion
    const { error } = await supabase
      .from("user_progress")
      .upsert(
        { user_id: userId, pdf_id: pdfId, page_id: pageId, section_id: sectionId, time_spent_seconds: timeSpent || 0 },
        { onConflict: "user_id,pdf_id,page_id" }
      );

    if (error) {
      console.error("Progress save error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update daily streak + XP (fire-and-forget, errors non-fatal)
    const today = new Date().toISOString().split("T")[0];
    try {
      await supabase
        .from("learning_streaks")
        .upsert(
          { user_id: userId, activity_date: today, pages_completed: 1, xp_earned: XP.PAGE_COMPLETE },
          { onConflict: "user_id,activity_date" }
        );
      // Increment if row already existed
      try {
        await supabase.rpc("increment_streak_pages", { p_user_id: userId, p_date: today, p_xp: XP.PAGE_COMPLETE });
      } catch { /* non-critical */ }
    } catch { /* non-critical */ }

    // Update user_badges total_xp
    try {
      await supabase
        .from("user_badges")
        .upsert(
          { user_id: userId, total_xp: XP.PAGE_COMPLETE, updated_at: new Date().toISOString() },
          { onConflict: "user_id" }
        );
    } catch { /* non-critical */ }

    return NextResponse.json({ success: true, xp: XP.PAGE_COMPLETE });
  } catch (err) {
    console.error("Progress route error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
