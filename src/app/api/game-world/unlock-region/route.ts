import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import type { Region, UnlockCondition } from "@/types/game-world";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { islandId, regionId } = await req.json();
    if (!islandId || !regionId) {
      return NextResponse.json({ error: "islandId and regionId are required" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Fetch island data
    const { data: island, error: islandErr } = await supabase
      .from("islands")
      .select("regions")
      .eq("id", islandId)
      .eq("user_id", userId)
      .single();

    if (islandErr || !island) {
      return NextResponse.json({ error: "Island not found" }, { status: 404 });
    }

    // Find target region
    const regions = island.regions as Region[];
    const targetRegion = regions.find(r => r.id === regionId);
    if (!targetRegion) {
      return NextResponse.json({ error: "Region not found" }, { status: 404 });
    }

    // Evaluate unlock condition
    const { evaluateUnlockCondition } = await import("@/lib/world-generation-engine");
    const unlocked = await evaluateUnlockCondition(
      targetRegion.unlockCondition as UnlockCondition,
      islandId,
      userId
    );

    if (!unlocked) {
      return NextResponse.json({
        unlocked: false,
        reason: "Unlock conditions not met",
        condition: targetRegion.unlockCondition,
      });
    }

    // Update region status to available
    const { error: updateErr } = await supabase
      .from("user_region_progress")
      .update({ status: "available", updated_at: new Date().toISOString() })
      .eq("island_id", islandId)
      .eq("user_id", userId)
      .eq("region_id", regionId);

    if (updateErr) {
      return NextResponse.json({ error: "Failed to unlock region" }, { status: 500 });
    }

    // Update adjacent regions from locked to fog
    const adjacentIds = targetRegion.connections || [];
    if (adjacentIds.length > 0) {
      await supabase
        .from("user_region_progress")
        .update({ status: "fog", updated_at: new Date().toISOString() })
        .eq("island_id", islandId)
        .eq("user_id", userId)
        .in("region_id", adjacentIds)
        .eq("status", "locked");
    }

    return NextResponse.json({ unlocked: true, regionId });
  } catch (error) {
    console.error("Unlock region error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
