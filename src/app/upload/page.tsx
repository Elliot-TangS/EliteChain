import React from "react";
import PDFUploader from "@/components/upload/PDFUploader";
import TopNav from "@/components/landing/TopNav";
import { createAdminClient } from "@/lib/supabase/admin";
import { auth } from "@clerk/nextjs/server";
import { FileText, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export default async function UploadPage() {
  const { userId } = await auth();

  interface RecentUpload {
    id: string;
    file_name: string;
    file_size: number;
    created_at: string;
    [key: string]: unknown;
  }

  let recentUploads: RecentUpload[] = [];
  
  if (userId) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("pdf_uploads")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    recentUploads = (data || []) as RecentUpload[];
  }

  return (
    <main className="min-h-screen bg-brand-white relative flex flex-col font-sans">
      <TopNav />
      
      <div className="w-full max-w-5xl mx-auto pt-28 px-6 md:px-12 flex flex-col gap-12 pb-20">
        
        {/* Upload Section */}
        <div className="w-full bg-white rounded-3xl shadow-card p-8 md:p-12 border border-gray-100">
          <div className="text-center mb-8">
            <h1 className="font-display font-bold text-3xl md:text-4xl text-text-dark mb-3">
              Upload your study material
            </h1>
            <p className="text-text-gray text-lg">
              We&apos;ll transform your PDF into an interactive learning experience.
            </p>
          </div>
          <div className="max-w-xl mx-auto">
            <PDFUploader />
          </div>
        </div>

        {/* Recent Documents Section */}
        <div className="w-full flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-2xl text-text-dark">Recent Documents</h2>
            <span className="text-sm font-medium text-text-gray bg-gray-100 px-3 py-1 rounded-full">{recentUploads.length} files</span>
          </div>
          
          {recentUploads.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentUploads.map((doc) => (
                <Link href={`/learn/${doc.id}`} key={doc.id}>
                  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group flex flex-col h-full cursor-pointer hover:border-brand-coral-300">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="bg-brand-card-warm p-3 rounded-xl border border-orange-100 shrink-0 group-hover:bg-brand-coral-500 group-hover:text-white transition-colors">
                        <FileText className="w-6 h-6 text-brand-coral-500 group-hover:text-white" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h3 className="font-bold text-gray-900 truncate leading-tight mb-1" title={doc.file_name}>{doc.file_name}</h3>
                        <p className="text-xs font-medium text-brand-coral-600 bg-orange-50 px-2.5 py-1 rounded-md inline-block">
                          {(doc.file_size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        {dayjs(doc.created_at).fromNow()}
                      </div>
                      <span className="text-xs font-bold text-brand-coral-500 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Study <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="w-full bg-gray-50 rounded-2xl border border-dashed border-gray-200 p-12 flex flex-col items-center justify-center text-center">
               <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 mb-4">
                 <FileText className="w-8 h-8 text-gray-300" />
               </div>
               <h3 className="text-lg font-bold text-gray-700 mb-1">No documents yet</h3>
               <p className="text-sm font-medium text-gray-400">Upload your first PDF above to get started.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
