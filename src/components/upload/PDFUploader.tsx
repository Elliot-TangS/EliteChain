"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, Loader2, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import KYSModal, { KYSData } from "./KYSModal";

export default function PDFUploader() {
  const [isHovering, setIsHovering] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "extracting" | "uploading" | "uploaded" | "processing" | "generating" | "success" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [showKYS, setShowKYS] = useState(false);
  const [isInitialKYS, setIsInitialKYS] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState("");
  const router = useRouter();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
  };

  const processFile = (selectedFile: File) => {
    if (selectedFile.type !== "application/pdf") {
      alert("Please upload a PDF file.");
      return;
    }
    if (selectedFile.size > 50 * 1024 * 1024) {
      alert("File size exceeds 50MB limit.");
      return;
    }
    
    setFile(selectedFile);
    performUpload(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  /**
   * Extract text AND render page images from PDF using PDF.js in the browser
   */
  const extractFromPDF = async (pdfFile: File): Promise<{ text: string; pageCount: number }> => {
    const pdfjsLib = await import("pdfjs-dist");
    
    // Set worker source (local copy in public/)
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

    const arrayBuffer = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const textPages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      textPages.push(pageText);
    }

    return { text: textPages.join("\n\n"), pageCount: pdf.numPages };
  };

  /**
   * Render PDF pages as images and upload to Supabase Storage
   */
  const renderAndUploadPageImages = async (pdfFile: File, pdfId: string): Promise<Record<number, string>> => {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

    const arrayBuffer = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const pageUrls: Record<number, string> = {};
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return pageUrls;

    for (let i = 1; i <= pdf.numPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const scale = 2; // 2x for sharp rendering
        const viewport = page.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        // Convert canvas to blob
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png", 0.85)
        );

        if (blob) {
          // Upload to Supabase via API
          const formData = new FormData();
          formData.append("file", blob, `page-${i}.png`);
          formData.append("pdfId", pdfId);
          formData.append("page", String(i));

          const res = await fetch("/api/upload/page-image", {
            method: "POST",
            body: formData,
          });

          if (res.ok) {
            const data = await res.json();
            if (data.url) {
              pageUrls[i] = data.url;
            }
          }
        }
      } catch (err) {
        console.warn(`Failed to render page ${i}:`, err);
      }
    }

    return pageUrls;
  };

  const performUpload = async (uploadFile: File | null = file) => {
    if (!uploadFile) return;
    setUploadError(null);

    try {
      // Step 1: Extract text from PDF
      setUploadStatus("extracting");
      setStatusMessage("Extracting text and images from PDF...");
      setProgress(10);

      const { text, pageCount } = await extractFromPDF(uploadFile);
      setExtractedText(text);
      setProgress(25);

      // Step 2: Upload file to storage
      setUploadStatus("uploading");
      setStatusMessage("Uploading file...");

      const formData = new FormData();
      formData.append("file", uploadFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Upload failed");

      // Save the PDF ID
      const pdfId = result.pdfId;
      sessionStorage.setItem("current_pdf_id", pdfId);
      sessionStorage.setItem("extracted_text", text);
      sessionStorage.setItem("page_count", String(pageCount));

      // Save extracted text to the DB
      await fetch("/api/upload/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfId, extracted_text: text }),
      });

      setProgress(45);

      // Step 3: Render page images and upload to storage (background, non-blocking)
      setStatusMessage("Processing page images...");
      renderAndUploadPageImages(uploadFile, pdfId).then((pageUrls) => {
        sessionStorage.setItem("page_images", JSON.stringify(pageUrls));
      }).catch((err) => console.warn("Page image rendering failed:", err));

      setProgress(60);
      setUploadStatus("uploaded");
      setStatusMessage("Upload complete!");

      // Step 4: Check KYS
      checkKYS();
    } catch (err: unknown) {
      console.error("Upload error:", err);
      setUploadError(err instanceof Error ? err.message : "Failed to upload file");
      setUploadStatus("error");
    }
  };

  const checkKYS = async () => {
    try {
      const res = await fetch("/api/user/kys");
      if (res.ok) {
        const { kys } = await res.json();
        if (kys && kys.completed) {
          setIsInitialKYS(false);
        } else {
          setIsInitialKYS(true);
        }
      } else {
        setIsInitialKYS(true);
      }
    } catch (err) {
      console.warn("KYS check failed:", err);
      setIsInitialKYS(true);
    }
    setShowKYS(true);
  };

  const handleKYSComplete = async (data: KYSData) => {
    if (isInitialKYS) {
      try {
        await fetch("/api/user/kys", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      } catch (err) {
        console.warn("Failed to save KYS:", err);
        localStorage.setItem("kys_profile", JSON.stringify(data));
      }
    }

    // Update prior_knowledge
    const pdfId = sessionStorage.getItem("current_pdf_id");
    if (pdfId) {
      await fetch("/api/upload/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfId, prior_knowledge: data.prior_knowledge }),
      });
    }

    sessionStorage.setItem("prior_knowledge", data.prior_knowledge);
    setShowKYS(false);
    startAIGeneration();
  };

  const handleKYSSkip = () => {
    setShowKYS(false);
    startAIGeneration();
  };

  const startAIGeneration = async () => {
    const pdfId = sessionStorage.getItem("current_pdf_id");
    const text = extractedText || sessionStorage.getItem("extracted_text") || "";

    if (!text || !pdfId) {
      // Fallback: navigate with mock data
      setUploadStatus("success");
      setTimeout(() => router.push(`/learn/${pdfId || "demo"}`), 1000);
      return;
    }

    try {
      // Step 1: Generate outline (chapter splitting)
      setUploadStatus("generating");
      setStatusMessage("AI is analyzing your document structure...");
      setProgress(70);

      const outlineRes = await fetch("/api/generate/outline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extracted_text: text }),
      });

      const outlineData = await outlineRes.json();
      if (!outlineRes.ok) throw new Error(outlineData.error || "Failed to generate outline");

      const chapters = outlineData.chapters || [];
      sessionStorage.setItem("chapters", JSON.stringify(chapters));

      // Step 2: Generate first chapter immediately
      setStatusMessage("Creating your personalized learning experience...");
      setProgress(85);

      if (chapters.length > 0) {
        const sectionRes = await fetch("/api/generate/section", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pdf_id: pdfId,
            chapter_index: 0,
            chapter_text: chapters[0].text,
          }),
        });

        const sectionData = await sectionRes.json();
        if (!sectionRes.ok) {
          console.warn("First section generation failed:", sectionData.error);
        }
      }

      setProgress(100);
      setUploadStatus("success");
      setStatusMessage("Ready! Redirecting to your learning experience...");

      // Generate remaining chapters in background (don't await)
      for (let i = 1; i < chapters.length; i++) {
        fetch("/api/generate/section", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pdf_id: pdfId,
            chapter_index: i,
            chapter_text: chapters[i].text,
          }),
        }).catch((err) => console.warn(`Background gen for ch${i} failed:`, err));
      }

      // Navigate after short delay
      setTimeout(() => router.push(`/learn/${pdfId}`), 1500);

    } catch (err) {
      console.error("AI generation error:", err);
      setUploadError(err instanceof Error ? err.message : "AI generation failed");
      setUploadStatus("error");
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      
      {uploadStatus === "idle" && (
        <div 
          className={`relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all bg-gray-50/50 cursor-pointer min-h-[300px]
            ${isHovering ? "border-brand-coral-500 bg-orange-50/30" : "border-gray-300 hover:border-gray-400"}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById("pdf-upload")?.click()}
        >
          <input 
            type="file" 
            id="pdf-upload" 
            accept="application/pdf" 
            className="hidden" 
            onChange={handleFileInput}
          />
          
          <div className={`p-4 rounded-full mb-4 transition-colors ${isHovering ? "bg-orange-100 text-brand-coral-500" : "bg-gray-100 text-gray-400"}`}>
            <Upload className="w-8 h-8" />
          </div>
          
          <h3 className="text-xl font-semibold text-text-dark mb-2">
            Drag & drop your PDF here
          </h3>
          <p className="text-text-gray mb-6">
            Files up to 50MB are supported
          </p>
          
          <span className="text-sm font-semibold text-brand-coral-600 px-6 py-2 rounded-full border border-brand-coral-200 bg-white shadow-sm">
            or click to browse
          </span>
        </div>
      )}

      <AnimatePresence mode="popLayout">
        {uploadStatus !== "idle" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="border border-gray-200 rounded-2xl p-6 bg-white min-h-[200px] flex flex-col justify-center"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-brand-card-warm p-3 rounded-xl border border-orange-100">
                <FileText className="w-8 h-8 text-brand-coral-500" />
              </div>
              <div className="flex-1 overflow-hidden">
                <h4 className="font-semibold text-text-dark truncate">
                  {file?.name || "Document.pdf"}
                </h4>
                <p className="text-sm text-text-gray">
                  {file ? (file.size / (1024 * 1024)).toFixed(2) : "0"} MB
                </p>
              </div>
              
              {uploadStatus === "success" && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </motion.div>
              )}
            </div>

            {(uploadStatus === "extracting" || uploadStatus === "uploading") && (
              <div className="w-full">
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-text-gray">{statusMessage}</span>
                  <span className="text-brand-coral-600">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                  <motion.div 
                    className="bg-brand-coral-500 h-2.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "easeOut" }}
                  />
                </div>
              </div>
            )}

            {(uploadStatus === "uploaded" || uploadStatus === "processing" || uploadStatus === "generating" || uploadStatus === "success") && (
              <div className="flex flex-col items-center justify-center py-4 bg-orange-50/50 rounded-xl border border-orange-100/50">
                <div className="flex items-center gap-3">
                  {uploadStatus !== "success" && (
                    <Loader2 className="w-5 h-5 text-brand-coral-500 animate-spin" />
                  )}
                  <span className="font-medium text-brand-coral-600">
                    {statusMessage || (
                      uploadStatus === "uploaded" ? "Checking personal profile..." :
                      uploadStatus === "generating" ? "AI is creating your content..." :
                      uploadStatus === "processing" ? "Processing with AI..." : 
                      "Ready to learn!"
                    )}
                  </span>
                </div>
                {uploadStatus === "generating" && (
                  <div className="mt-3 w-full max-w-[280px]">
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <motion.div 
                        className="bg-brand-coral-500 h-1.5 rounded-full"
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: "easeOut" }}
                      />
                    </div>
                    <p className="text-xs text-text-gray mt-2 text-center">
                      Extracting concepts, generating quizzes, and preparing interactive content...
                    </p>
                  </div>
                )}
              </div>
            )}

            {uploadStatus === "error" && uploadError && (
              <div className="flex flex-col items-center justify-center p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm font-medium mt-4">
                {uploadError}
                <button 
                  onClick={() => setUploadStatus("idle")}
                  className="mt-3 underline text-red-500 hover:text-red-700"
                >
                  Try Again
                </button>
              </div>
            )}
            
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showKYS && (
          <KYSModal 
            onComplete={handleKYSComplete} 
            onSkip={handleKYSSkip} 
            isInitialProfile={isInitialKYS} 
          />
        )}
      </AnimatePresence>

    </div>
  );
}
