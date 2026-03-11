"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FileText, BookOpen, Presentation, Headphones, Network, BookMarked } from "lucide-react";
import { UserButton } from "@clerk/nextjs";

export type TabType = "source" | "text" | "slides" | "audio" | "mindmap";

interface TopNavTabsProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  documentTitle?: string;
}

export default function TopNavTabs({ activeTab, setActiveTab, documentTitle }: TopNavTabsProps) {
  const tabs = [
    { id: "source", label: "Source", icon: FileText, color: "text-red-500", bg: "bg-red-500/15" },
    { id: "text", label: "Immersive Text", icon: BookOpen, color: "text-brand-coral-500", bg: "bg-brand-coral-500/15" },
    { id: "slides", label: "Slides & Narration", icon: Presentation, color: "text-green-500", bg: "bg-green-500/15" },
    { id: "audio", label: "Audio Lesson", icon: Headphones, color: "text-red-400", bg: "bg-red-400/15" },
    { id: "mindmap", label: "Mindmap", icon: Network, color: "text-purple-500", bg: "bg-purple-500/15" },
  ];

  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="w-full flex items-center justify-between px-4 h-16">
        
        {/* Left: Logo & Badge */}
        <div className="flex items-center gap-3 w-1/4">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="EliteChain" width={120} height={112} className="h-8 w-auto" priority />
          </Link>
        </div>

        {/* Middle: Document title */}
        <div className="hidden md:flex items-center justify-center gap-2.5 w-2/4 min-w-0">
          {documentTitle ? (
            <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 max-w-md">
              <BookMarked className="w-3.5 h-3.5 text-brand-coral-500 shrink-0" />
              <span className="text-sm font-semibold text-text-dark truncate">
                {documentTitle}
              </span>
            </div>
          ) : (
            <div className="h-7 w-48 bg-gray-100 rounded-full animate-pulse" />
          )}
        </div>

        {/* Right: Icons */}
        <div className="flex items-center justify-end gap-3 w-1/4">
          <UserButton />
        </div>
      </div>

      {/* Tabs */}
      <div className="w-full flex justify-center px-4 overflow-x-auto no-scrollbar">
        <nav className="flex items-center gap-2 md:gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all whitespace-nowrap ${
                  isActive 
                    ? `border-transparent ${tab.bg} rounded-t-lg` 
                    : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-t-lg"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? tab.color : ""}`} />
                <span className={`text-sm font-semibold ${isActive ? "text-gray-900" : ""}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
