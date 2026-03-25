import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { XP, getNextReviewDate } from "@/lib/xp";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { wrongAnswerId, correct } = await request.json();
    if (!wrongAnswerId) return NextResponse.json({ error: "Missing wrongAnswerId" }, { status: 400 });

    const supabase = createAdminClient();

    // Fetch current review state
    const { data: wa } = await supabase
      .from("wrong_answers")
      .select("review_count, variant_status")
      .eq("id", wrongAnswerId)
      .eq("user_id", userId)
      .single();

    if (!wa) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const newReviewCount = (wa.review_count || 0) + 1;
    const nextReview = correct ? getNextReviewDate(newReviewCount) : getNextReviewDate(0); // Reset if wrong

    await supabase
      .from("wrong_answers")
      .update({
        review_count: newReviewCount,
        last_reviewed_at: new Date().toISOString(),
        next_review_at: nextReview.toISOString(),
        variant_status: correct && newReviewCount >= 3 ? "mastered" : "reviewed",
      })
      .eq("id", wrongAnswerId);

    // Award XP
    const today = new Date().toISOString().split("T")[0];
    try {
      await supabase
        .from("learning_streaks")
        .upsert(
          { user_id: userId, activity_date: today, xp_earned: XP.REVIEW_COMPLETE },
          { onConflict: "user_id,activity_date" }
        );
    } catch { /* non-critical */ }

    return NextResponse.json({ success: true, xp: XP.REVIEW_COMPLETE });
  } catch (err) {
    console.error("Review complete error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
