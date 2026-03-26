import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const pdfId = formData.get("pdfId") as string;
    const page = formData.get("page") as string;

    if (!file || !pdfId || !page) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Verify the PDF belongs to this user
    const { data: pdf } = await supabase
      .from("pdf_uploads")
      .select("user_id")
      .eq("id", pdfId)
      .single();

    if (!pdf || pdf.user_id !== userId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Upload the page image to storage
    const filePath = `${userId}/${pdfId}/pages/page-${page}.png`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: storageError } = await supabase.storage
      .from("pdfs")
      .upload(filePath, buffer, {
        contentType: "image/png",
        upsert: true,
      });

    if (storageError) {
      console.error("Page image upload error:", storageError);
      return NextResponse.json({ error: storageError.message }, { status: 500 });
    }

    // Generate a signed URL (valid for 7 days)
    const { data: signedData } = await supabase.storage
      .from("pdfs")
      .createSignedUrl(filePath, 60 * 60 * 24 * 7);

    return NextResponse.json({
      success: true,
      url: signedData?.signedUrl || null,
      page: parseInt(page),
    });
  } catch (error) {
    console.error("Page image upload error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
