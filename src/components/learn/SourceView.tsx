"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface SourceViewProps {
  pdfUrl?: string;
  pdfId?: string;
}

export default function SourceView({ pdfUrl, pdfId }: SourceViewProps) {
  const [url, setUrl] = useState<string | null>(pdfUrl || null);
  const [loading, setLoading] = useState(!pdfUrl);

  useEffect(() => {
    if (pdfUrl) {
      setUrl(pdfUrl);
      setLoading(false);
      return;
    }

    // Demo mode — use static PDF
    if (pdfId === "demo") {
      setUrl("/demo-audio/source.pdf");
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
  }, [pdfUrl, pdfId]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--l-text4)" }} />
      </div>
    );
  }

  if (!url) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8" style={{ color: "var(--l-text3)" }}>
        <div className="text-center">
          <p className="text-4xl mb-4">📄</p>
          <p className="font-medium mb-1" style={{ color: "var(--l-text2)" }}>No source PDF available</p>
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
