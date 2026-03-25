import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { pdfId } = await request.json();
    if (!pdfId) {
      return NextResponse.json({ error: "Missing pdfId" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Verify ownership
    const { data: doc, error: fetchErr } = await supabase
      .from("pdf_uploads")
      .select("id, user_id, storage_path")
      .eq("id", pdfId)
      .single();

    if (fetchErr || !doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (doc.user_id !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete from storage
    if (doc.storage_path) {
      await supabase.storage.from("pdfs").remove([doc.storage_path]);
    }

    // Delete generated content
    await supabase.from("generated_sections").delete().eq("pdf_id", pdfId);

    // Delete the record
    const { error: deleteErr } = await supabase
      .from("pdf_uploads")
      .delete()
      .eq("id", pdfId);

    if (deleteErr) {
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
