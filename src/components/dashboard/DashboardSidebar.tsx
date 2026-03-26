"use client";

import { motion } from "framer-motion";
import {
  Home,
  FolderOpen,
  RotateCcw,
  BarChart3,
  Target,
  Globe,
  Settings,
  Upload,
  Sun,
  Moon,
} from "lucide-react";
import Link from "next/link";
import { getLevel } from "@/lib/xp";
import { useAppTheme } from "@/lib/app-theme";


interface DashboardSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  displayName: string;
  totalXp: number;
  currentStreak: number;
}

const mainNav = [
  { id: "home", label: "Home", icon: Home },
  { id: "library", label: "Library", icon: FolderOpen },
  { id: "review", label: "Review", icon: RotateCcw },
  { id: "stats", label: "Stats", icon: BarChart3 },
  { id: "challenge", label: "Challenge", icon: Target },
  { id: "world", label: "World", icon: Globe },
] as const;

const bottomNav = [
  { id: "settings", label: "Settings", icon: Settings },
] as const;

export default function DashboardSidebar({
  activeTab,
  onTabChange,
  displayName,
  totalXp,
  currentStreak,
}: DashboardSidebarProps) {
  const { title } = getLevel(totalXp);
  const firstLetter = displayName?.charAt(0)?.toUpperCase() || "?";
  const { theme, toggleTheme } = useAppTheme();

  const NavButton = ({ item, active }: { item: { id: string; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }; active: boolean }) => (
    <button
      onClick={() => onTabChange(item.id)}
      className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-sans transition-all duration-200"
      style={{
        background: active ? "var(--a-bg-el)" : "transparent",
        color: active ? "var(--a-text)" : "var(--a-text2)",
        fontWeight: active ? 500 : 400,
        backdropFilter: active ? "blur(12px)" : undefined,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: active ? "var(--a-border)" : "transparent",
      }}
      onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = "var(--a-bg-hover)"; e.currentTarget.style.transform = "translateX(2px)"; } }}
      onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "translateX(0)"; } }}
    >
      {active && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full bg-indigo-500"
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
        />
      )}
      <item.icon size={18} strokeWidth={active ? 2 : 1.5} />
      {item.label}
    </button>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 flex-col gap-2 p-4 z-40"
        style={{ background: "var(--a-bg-sidebar)", borderRight: "1px solid var(--a-border)" }}
      >
        {/* User section */}
        <div className="rounded-2xl p-4 mb-2" style={{ background: "var(--a-bg-el)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-display font-semibold text-sm shrink-0">
              {firstLetter}
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold truncate" style={{ color: "var(--a-text)" }}>
                {displayName}
                {currentStreak > 0 && (
                  <span className="ml-1.5 text-xs">🔥 {currentStreak}</span>
                )}
              </p>
              <span className="inline-block mt-0.5 text-[10px] font-sans font-medium text-indigo-600 px-2 py-0.5 rounded-full" style={{ background: "var(--a-bg-card)" }}>
                {title} · {totalXp} XP
              </span>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <nav className="flex flex-col gap-0.5 flex-1">
          {mainNav.map((item) => (
            <NavButton key={item.id} item={item} active={activeTab === item.id} />
          ))}

          <div className="my-2 h-px" style={{ background: "var(--a-border)" }} />

          {bottomNav.map((item) => (
            <NavButton key={item.id} item={item} active={activeTab === item.id} />
          ))}

          <Link
            href="/upload"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-sans transition-all duration-200"
            style={{ color: "var(--a-text2)" }}
          >
            <Upload size={18} strokeWidth={1.5} />
            Upload
          </Link>

          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-sans transition-all duration-200 mt-auto"
            style={{ color: "var(--a-text2)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--a-bg-hover)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            {theme === "dark" ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </nav>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
        style={{ background: "var(--a-bg-mobile-bar)", borderTop: "1px solid var(--a-border)" }}
      >
        {mainNav.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="relative flex flex-col items-center gap-0.5 py-2 px-3 text-[10px] font-sans transition-colors"
              style={{ color: active ? "#6366F1" : "var(--a-text2)" }}
            >
              {active && (
                <motion.div
                  layoutId="mobile-active"
                  className="absolute -top-px left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full bg-indigo-500"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <item.icon size={20} strokeWidth={active ? 2 : 1.5} />
            </button>
          );
        })}
        <Link
          href="/upload"
          className="flex flex-col items-center gap-0.5 py-2 px-3 text-[10px] font-sans"
          style={{ color: "var(--a-text2)" }}
        >
          <Upload size={20} strokeWidth={1.5} />
        </Link>
      </nav>
    </>
  );
}