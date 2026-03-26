import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ pdfId: string }> }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId } = await params;
    const { getContentGraph } = await import("@/lib/content-graph");
    const graph = await getContentGraph(pdfId, userId);

    return NextResponse.json({ graph });
  } catch (error) {
    console.error("Content graph fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
