import type { Metadata } from "next";
import React from "react";
import PDFUploader from "@/components/upload/PDFUploader";
import { createAdminClient } from "@/lib/supabase/admin";
import { auth } from "@clerk/nextjs/server";
import { FileText, Clock, ArrowRight, ArrowLeft } from "lucide-react";
import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { AppThemeProvider } from "@/lib/app-theme";
import UploadThemeToggle from "@/components/upload/UploadThemeToggle";
import { createPageMetadata } from "@/lib/seo";

dayjs.extend(relativeTime);

export const metadata: Metadata = createPageMetadata({
  title: "Upload Workspace",
  description: "Upload private PDFs to generate personalized study content inside EliteChain.",
  path: "/upload",
  index: false,
});

export default async function UploadPage() {
  const { userId } = await auth();

  interface RecentUpload {
    id: string;
    file_name: string;
    file_size: number;
    created_at: string;
  }

  let recentUploads: RecentUpload[] = [];

  if (userId) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("pdf_uploads")
      .select("id, file_name, file_size, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(3);

    recentUploads = (data || []) as RecentUpload[];
  }

  return (
    <AppThemeProvider>
      <main className="min-h-screen flex flex-col font-sans" style={{ background: "var(--a-bg)" }}>
        {/* Minimal header with back button + theme toggle */}
        <header className="w-full max-w-4xl mx-auto px-6 pt-8 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm transition-colors"
            style={{ color: "var(--a-text2)" }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <UploadThemeToggle />
          </div>
        </header>

        <div className="w-full max-w-4xl mx-auto px-6 pb-20 mt-8">
          {/* Upload section */}
          <section className="mb-16">
            <h1 className="font-display font-bold text-3xl tracking-tight mb-1" style={{ color: "var(--a-text)" }}>
              Upload
            </h1>
            <p className="mb-8" style={{ color: "var(--a-text2)" }}>
              Drop a PDF and we&apos;ll turn it into something you&apos;ll actually want to study.
            </p>
            <PDFUploader />
          </section>

          {/* Recent uploads */}
          {recentUploads.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-lg" style={{ color: "var(--a-text)" }}>Recent uploads</h2>
                <Link
                  href="/dashboard"
                  className="text-xs font-medium text-indigo-500 hover:text-indigo-600 transition-colors flex items-center gap-1"
                >
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="divide-y rounded-2xl" style={{ background: "var(--a-bg-card)", borderWidth: 1, borderStyle: "solid", borderColor: "var(--a-border)" }}>
                {recentUploads.map((doc) => (
                  <Link href={`/learn/${doc.id}`} key={doc.id}>
                    <div
                      className="group flex items-center gap-4 px-5 py-4 transition-colors cursor-pointer first:rounded-t-2xl last:rounded-b-2xl"
                      style={{ borderColor: "var(--a-border)" }}
                    >
                      <div className="p-2 rounded-xl transition-colors shrink-0 group-hover:bg-indigo-50" style={{ background: "var(--a-bg-el)" }}>
                        <FileText className="w-4 h-4 group-hover:text-indigo-500 transition-colors" style={{ color: "var(--a-text2)" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: "var(--a-text)" }}>{doc.file_name}</p>
                        <p className="text-xs mt-0.5" style={{ color: "var(--a-text2)" }}>
                          {(doc.file_size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                      <span className="flex items-center gap-1 text-xs shrink-0" style={{ color: "var(--a-text2)" }}>
                        <Clock className="w-3 h-3" />
                        {dayjs(doc.created_at).fromNow()}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" style={{ color: "var(--a-text2)" }} />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </AppThemeProvider>
  );
}
