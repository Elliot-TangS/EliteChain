import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pdfId = request.nextUrl.searchParams.get("pdfId");
    if (!pdfId) {
      return NextResponse.json({ error: "Missing pdfId" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Get the storage path
    const { data: pdf, error } = await supabase
      .from("pdf_uploads")
      .select("storage_path, user_id")
      .eq("id", pdfId)
      .single();

    if (error || !pdf || pdf.user_id !== userId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Generate a signed URL (valid for 1 hour)
    const { data: signedData, error: signError } = await supabase.storage
      .from("pdfs")
      .createSignedUrl(pdf.storage_path, 3600);

    if (signError || !signedData) {
      return NextResponse.json({ error: "Failed to get PDF URL" }, { status: 500 });
    }

    return NextResponse.json({ url: signedData.signedUrl });
  } catch (error) {
    console.error("PDF URL error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
