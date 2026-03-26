import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { fetchTrendingContextServer } from "@/lib/search-context";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { interests } = await request.json();

    if (!interests?.length) {
      return NextResponse.json({ trending: [] });
    }

    const trending = await fetchTrendingContextServer(interests);
    return NextResponse.json({ trending });
  } catch (error) {
    console.error("[Search Trending] error:", error);
    return NextResponse.json({ trending: [] });
  }
}
