import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ islandId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { islandId } = await params;
    const supabase = createAdminClient();

    // Fetch region progress
    const { data: regionProgress, error: progressErr } = await supabase
      .from("user_region_progress")
      .select("*")
      .eq("island_id", islandId)
      .eq("user_id", userId);

    if (progressErr) {
      return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 });
    }

    // Fetch recent battles
    const { data: recentBattles } = await supabase
      .from("battle_records")
      .select("*")
      .eq("island_id", islandId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    // Aggregate stats
    const totalXp = (regionProgress || []).reduce((sum, r) => sum + (r.xp_earned || 0), 0);
    const totalCompleted = (regionProgress || []).reduce(
      (sum, r) => sum + (r.encounters_completed?.length || 0), 0
    );
    const currentRegion = (regionProgress || []).find(r => r.status === "in_progress");

    return NextResponse.json({
      progress: {
        islandId,
        userId,
        regionProgress: regionProgress || [],
        totalXpEarned: totalXp,
        totalEncountersCompleted: totalCompleted,
        currentRegionId: currentRegion?.region_id || null,
        recentBattles: recentBattles || [],
      },
    });
  } catch (error) {
    console.error("Get progress error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
