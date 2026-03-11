import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    // 1. Verify user identity via Clerk
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Parse the uploaded file
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Invalid file type. Only PDF is supported." },
        { status: 400 }
      );
    }

    // 3. Use Admin client (bypasses RLS) for server-side operations
    const supabase = createAdminClient();

    // 4. Ensure user profile exists
    await supabase.from("profiles").upsert(
      {
        id: userId,
        display_name: "User",
      },
      { onConflict: "id" }
    );

    // 5. Upload file to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: storageError } = await supabase.storage
      .from("pdfs")
      .upload(filePath, buffer, {
        contentType: "application/pdf",
      });

    if (storageError) {
      console.error("Storage error:", storageError);
      return NextResponse.json(
        { error: `Storage error: ${storageError.message}` },
        { status: 500 }
      );
    }

    // 6. Insert record into pdf_uploads table
    const { data: pdfRecord, error: dbError } = await supabase
      .from("pdf_uploads")
      .insert({
        user_id: userId,
        file_name: file.name,
        file_size: file.size,
        storage_path: filePath,
        status: "uploaded",
      })
      .select()
      .single();

    if (dbError) {
      console.error("DB error:", dbError);
      return NextResponse.json(
        { error: `Database error: ${dbError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      pdfId: pdfRecord.id,
      fileName: file.name,
      message: "File uploaded successfully.",
    });
  } catch (error) {
    console.error("Upload route error:", error);
    return NextResponse.json(
      { error: "Internal server error during upload" },
      { status: 500 }
    );
  }
}
