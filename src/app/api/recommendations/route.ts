import { auth } from "@clerk/nextjs/server";
import { getRecommendations } from "@/lib/recommendation-engine";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const recommendations = await getRecommendations(userId);
    return NextResponse.json({ recommendations });
  } catch (err) {
    console.error("GET /api/recommendations error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
