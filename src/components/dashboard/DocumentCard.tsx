"use client";

import React, { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Clock, ArrowRight, Trash2, Loader2, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { GLASS, glassStyle, glassHoverStyle } from "@/lib/motion-variants";

dayjs.extend(relativeTime);

interface DocumentCardProps {
  doc: {
    id: string;
    file_name: string;
    file_size: number;
    created_at: string;
    category?: string;
  };
  pagesCompleted?: number;
  quizInfo?: { count: number; avgScore: number };
}

/* ── Delete Confirmation Modal ── */
function DeleteModal({
  fileName,
  onConfirm,
  onCancel,
  loading,
}: {
  fileName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCancel, loading]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 backdrop-blur-sm"
        style={{ background: "var(--a-bg-modal-backdrop)" }}
        onClick={loading ? undefined : onCancel}
      />

      {/* Dialog */}
      <motion.div
        className="relative rounded-2xl shadow-xl w-full max-w-[360px] overflow-hidden backdrop-blur-2xl"
        style={{ background: "var(--a-bg-card)", borderWidth: 1, borderStyle: "solid", borderColor: "var(--a-border)", boxShadow: "var(--a-card-shadow)" }}
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Content */}
        <div className="px-6 pt-6 pb-5 flex flex-col items-center text-center">
          <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="font-display font-semibold text-[17px] mb-1.5" style={{ color: "var(--a-text)" }}>
            Delete document?
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--a-text2)" }}>
            <span className="font-medium" style={{ color: "var(--a-text)" }}>{fileName}</span>{" "}
            and all generated content will be permanently removed.
          </p>
        </div>

        {/* Actions — Apple-style stacked divider buttons */}
        <div className="border-t" style={{ borderColor: "var(--a-border)" }}>
          <div className="grid grid-cols-2 divide-x" style={{ "--tw-divide-opacity": 1, "--tw-divide-color": "var(--a-border)" } as React.CSSProperties}>
            <button
              onClick={onCancel}
              disabled={loading}
              className="py-3.5 text-[15px] font-medium transition-colors cursor-pointer disabled:opacity-40"
              style={{ color: "var(--a-text)" }}
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="py-3.5 text-[15px] font-semibold text-red-500 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deleting
                </>
              ) : (
                "Delete"
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Error Toast ── */
function ErrorToast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <motion.div
      className="fixed bottom-6 left-1/2 z-[300] -translate-x-1/2 text-sm font-medium px-5 py-3 rounded-full shadow-lg"
      style={{ background: "var(--a-bg-toast)", color: "var(--a-text-on-toast)" }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.2 }}
    >
      {message}
    </motion.div>
  );
}

/* ── Main Component ── */
export default function DocumentCard({ doc, pagesCompleted = 0, quizInfo }: DocumentCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const router = useRouter();

  const openConfirm = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(true);
  }, []);

  const closeConfirm = useCallback(() => {
    if (!deleting) setShowConfirm(false);
  }, [deleting]);

  const handleDelete = useCallback(async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/upload/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfId: doc.id }),
      });

      if (res.ok) {
        setShowConfirm(false);
        setDeleted(true);
        setTimeout(() => router.refresh(), 300);
      } else {
        const data = await res.json();
        setShowConfirm(false);
        setError(data.error || "Failed to delete");
        setDeleting(false);
      }
    } catch {
      setShowConfirm(false);
      setError("Failed to delete");
      setDeleting(false);
    }
  }, [doc.id, router]);

  if (deleted) {
    return (
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25 }}
        className="rounded-2xl p-5 h-full"
        style={{ background: "var(--a-bg-card)", borderWidth: 1, borderStyle: "solid", borderColor: "var(--a-border)" }}
      />
    );
  }

  return (
    <>
      <Link href={`/learn/${doc.id}`}>
        <motion.div
          className={`group relative ${GLASS} p-5 flex flex-col h-full`}
          style={hovered ? { ...glassStyle, ...glassHoverStyle } : glassStyle}
          whileHover={{ y: -3 }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Delete button */}
          <button
            onClick={openConfirm}
            disabled={deleting}
            className="absolute top-3 right-3 p-2 rounded-xl opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all z-10 cursor-pointer"
            style={{ color: "var(--a-text2)" }}
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3 mb-4">
            <div className="p-2.5 rounded-xl transition-colors shrink-0" style={{ background: "var(--a-bg-el)" }}>
              <FileText className="w-5 h-5 text-indigo-500 transition-colors" />
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <h3
                className="font-semibold text-sm truncate leading-tight"
                style={{ color: "var(--a-text)" }}
                title={doc.file_name}
              >
                {doc.file_name}
              </h3>
              <p className="text-xs mt-1" style={{ color: "var(--a-text2)" }}>
                {(doc.file_size / (1024 * 1024)).toFixed(1)} MB
              </p>
            </div>
          </div>

          {/* Progress indicator */}
          {pagesCompleted > 0 && (
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs" style={{ color: "var(--a-text2)" }}>{pagesCompleted} pages completed</span>
                {quizInfo && (
                  <span className="text-xs text-indigo-500 font-medium">{quizInfo.avgScore}% avg</span>
                )}
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--a-bg-el)" }}>
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{ width: `${Math.min(pagesCompleted * 5, 100)}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-auto flex items-center justify-between pt-3 border-t" style={{ borderColor: "var(--a-border)" }}>
            <span className="flex items-center gap-1 text-xs" style={{ color: "var(--a-text2)" }}>
              <Clock className="w-3 h-3" />
              {dayjs(doc.created_at).fromNow()}
            </span>
            <span className="text-xs font-medium text-indigo-500 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
              Open <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </motion.div>
      </Link>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {showConfirm && (
          <DeleteModal
            fileName={doc.file_name}
            onConfirm={handleDelete}
            onCancel={closeConfirm}
            loading={deleting}
          />
        )}
      </AnimatePresence>

      {/* Error toast */}
      <AnimatePresence>
        {error && (
          <ErrorToast message={error} onDismiss={() => setError(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
