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

    const { data, error } = await supabase
      .from("islands")
      .select("*")
      .eq("id", islandId)
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Island not found" }, { status: 404 });
    }

    return NextResponse.json({ island: data });
  } catch (error) {
    console.error("Get island error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
