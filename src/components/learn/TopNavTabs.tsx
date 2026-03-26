"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FileText, BookOpen, Presentation, Headphones, Network, BookMarked, Sun, Moon } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { useLearnTheme } from "@/lib/learn-theme";

export type TabType = "source" | "text" | "slides" | "audio" | "mindmap";

interface TopNavTabsProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  documentTitle?: string;
}

export default function TopNavTabs({ activeTab, setActiveTab, documentTitle }: TopNavTabsProps) {
  const { theme, toggleTheme } = useLearnTheme();

  const tabs = [
    { id: "source", label: "Source", icon: FileText },
    { id: "text", label: "Immersive Text", icon: BookOpen },
    { id: "slides", label: "Slides & Narration", icon: Presentation },
    { id: "audio", label: "Audio Lesson", icon: Headphones },
    { id: "mindmap", label: "Mindmap", icon: Network },
  ];

  return (
    <header
      className="w-full sticky top-0 z-40 transition-colors duration-300"
      style={{ background: "var(--l-bg-el)", borderBottom: "1px solid var(--l-border)" }}
    >
      <div className="w-full flex items-center justify-between px-4 h-14">
        {/* Left: Logo */}
        <div className="flex items-center gap-3 w-1/4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo.png" alt="EliteChain" width={120} height={112}
              className="h-7 w-auto transition-all duration-300"
              style={{ filter: "var(--l-logo-filter)" }}
              priority
            />
          </Link>
        </div>

        {/* Middle: Document title */}
        <div className="hidden md:flex items-center justify-center gap-2.5 w-2/4 min-w-0">
          {documentTitle ? (
            <div
              className="flex items-center gap-2 px-4 py-1.5 rounded-full max-w-md transition-colors duration-300"
              style={{ background: "var(--l-bg-card)", border: "1px solid var(--l-border)" }}
            >
              <BookMarked className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--l-text3)" }} />
              <span className="text-sm font-medium truncate" style={{ color: "var(--l-text2)" }}>
                {documentTitle}
              </span>
            </div>
          ) : (
            <div className="h-7 w-48 rounded-full animate-pulse" style={{ background: "var(--l-bg-card)" }} />
          )}
        </div>

        {/* Right: Theme toggle + User */}
        <div className="flex items-center justify-end gap-2 w-1/4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-all duration-200 cursor-pointer"
            style={{ color: "var(--l-text3)", background: "var(--l-bg-card)" }}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <UserButton />
        </div>
      </div>

      {/* Tabs */}
      <div className="w-full flex justify-center px-4 overflow-x-auto no-scrollbar">
        <nav className="flex items-center gap-1 md:gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all whitespace-nowrap text-sm font-medium"
                style={isActive ? {
                  background: "rgba(99,102,241,0.12)",
                  color: "#818cf8",
                  border: "1px solid rgba(99,102,241,0.25)",
                } : {
                  color: "var(--l-text3)",
                  border: "1px solid transparent",
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
