"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { INTEREST_CATEGORIES, type InterestCategory } from "@/lib/interests";

interface InterestPickerProps {
  value: Record<string, string[]>;
  onChange: (value: Record<string, string[]>) => void;
  locale?: "en" | "zh";
}

export default function InterestPicker({ value, onChange, locale = "en" }: InterestPickerProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const isZh = locale === "zh";

  const toggleCategory = (catId: string) => {
    setExpandedCategory((prev) => (prev === catId ? null : catId));
  };

  const toggleTag = (catId: string, tagId: string) => {
    const current = value[catId] || [];
    const next = current.includes(tagId)
      ? current.filter((t) => t !== tagId)
      : [...current, tagId];

    const updated = { ...value };
    if (next.length === 0) {
      delete updated[catId];
    } else {
      updated[catId] = next;
    }
    onChange(updated);
  };

  const getSelectedCount = (catId: string) => (value[catId] || []).length;
  const totalSelected = Object.values(value).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="space-y-2">
      <p className="text-xs mb-3" style={{ color: "var(--a-text2)" }}>
        {isZh ? `已选 ${totalSelected} 个兴趣` : `${totalSelected} interests selected`}
      </p>

      {INTEREST_CATEGORIES.map((cat) => (
        <CategoryRow
          key={cat.id}
          category={cat}
          isExpanded={expandedCategory === cat.id}
          selectedTags={value[cat.id] || []}
          selectedCount={getSelectedCount(cat.id)}
          onToggleExpand={() => toggleCategory(cat.id)}
          onToggleTag={(tagId) => toggleTag(cat.id, tagId)}
          isZh={isZh}
        />
      ))}
    </div>
  );
}

function CategoryRow({
  category,
  isExpanded,
  selectedTags,
  selectedCount,
  onToggleExpand,
  onToggleTag,
  isZh,
}: {
  category: InterestCategory;
  isExpanded: boolean;
  selectedTags: string[];
  selectedCount: number;
  onToggleExpand: () => void;
  onToggleTag: (tagId: string) => void;
  isZh: boolean;
}) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--a-border)", background: "var(--a-bg-card)" }}>
      {/* Category header */}
      <button
        type="button"
        onClick={onToggleExpand}
        className="w-full flex items-center gap-3 px-4 py-3 transition-colors"
        style={{ color: "var(--a-text)" }}
      >
        <span className="text-xl">{category.emoji}</span>
        <span className="text-sm font-semibold flex-1 text-left" style={{ color: "var(--a-text)" }}>
          {isZh ? category.labelZh : category.label}
        </span>
        {selectedCount > 0 && (
          <span className="text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
            {selectedCount}
          </span>
        )}
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4" style={{ color: "var(--a-text2)" }} />
        </motion.div>
      </button>

      {/* Sub-tags */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 flex flex-wrap gap-2">
              {category.tags.map((tag) => {
                const isSelected = selectedTags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => onToggleTag(tag.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium transition-all"
                    style={isSelected
                      ? { background: "#6366F1", color: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }
                      : { background: "var(--a-bg-input)", color: "var(--a-text2)" }
                    }
                  >
                    <span className="text-sm">{tag.emoji}</span>
                    <span>{isZh ? tag.labelZh : tag.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
