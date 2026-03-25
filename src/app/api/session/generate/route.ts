import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { pdfId, duration, topicId } = await req.json();
    const { generateSession } = await import("@/lib/session-engine");
    const session = await generateSession(userId, pdfId, { duration, topicId });

    return NextResponse.json({ session });
  } catch (error) {
    console.error("Session generation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
