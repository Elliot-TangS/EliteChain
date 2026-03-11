"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface SourceViewProps {
  pdfUrl?: string;
}

export default function SourceView({ pdfUrl }: SourceViewProps) {
  const [url, setUrl] = useState<string | null>(pdfUrl || null);
  const [loading, setLoading] = useState(!pdfUrl);

  useEffect(() => {
    if (pdfUrl) {
      setUrl(pdfUrl);
      setLoading(false);
      return;
    }

    // Try to reconstruct the PDF URL from the stored info
    const storedPdfId = sessionStorage.getItem("current_pdf_id");
    if (!storedPdfId) {
      setLoading(false);
      return;
    }

    // Fetch the PDF storage path from the API
    async function fetchPdfUrl() {
      try {
        const res = await fetch(`/api/upload/pdf-url?pdfId=${storedPdfId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.url) {
            setUrl(data.url);
          }
        }
      } catch (err) {
        console.warn("Failed to fetch PDF URL:", err);
      }
      setLoading(false);
    }

    fetchPdfUrl();
  }, [pdfUrl]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-brand-coral-500 animate-spin" />
      </div>
    );
  }

  if (!url) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-gray-400">
        <div className="text-center">
          <p className="text-4xl mb-4">📄</p>
          <p className="font-medium mb-1">No source PDF available</p>
          <p className="text-sm">Upload a PDF first to view the original document here.</p>
        </div>
      </div>
    );
  }

  return (
    <iframe
      src={url}
      className="w-full h-full border-0"
      title="Source PDF"
    />
  );
}
