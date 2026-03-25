"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  User,
  GraduationCap,
  Heart,
  Globe,
  Shield,
  Check,
  Save,
  Loader2,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { useClerk } from "@clerk/nextjs";
import InterestPicker from "@/components/ui/InterestPicker";
import LanguageToggle from "@/components/ui/LanguageToggle";
import LearningPreferences from "@/components/settings/LearningPreferences";
import { flattenInterestCategories } from "@/lib/interests";

type Section = "profile" | "learning" | "interests" | "language" | "account";

const NAV_ITEMS: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "learning", label: "Learning Preferences", icon: GraduationCap },
  { id: "interests", label: "Interests", icon: Heart },
  { id: "language", label: "Language", icon: Globe },
  { id: "account", label: "Account", icon: Shield },
];

interface SettingsShellProps {
  displayName: string;
  email: string;
  kysData: {
    education_level: string;
    learning_goal: string;
    preferred_modes: string[];
    interests: string[];
    interest_categories?: Record<string, string[]>;
  };
}

export default function SettingsShell({ displayName, email, kysData }: SettingsShellProps) {
  const { signOut } = useClerk();
  const [active, setActive] = useState<Section>("profile");
  const [educationLevel, setEducationLevel] = useState(kysData.education_level);
  const [learningGoal, setLearningGoal] = useState(kysData.learning_goal);
  const [preferredModes, setPreferredModes] = useState<string[]>(kysData.preferred_modes);
  const [interests, setInterests] = useState<string[]>(kysData.interests);
  const [interestCategories, setInterestCategories] = useState<Record<string, string[]>>(
    kysData.interest_categories ?? {},
  );

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const toggleMode = (id: string) => {
    setPreferredModes((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/user/kys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          education_level: educationLevel,
          learning_goal: learningGoal,
          preferred_modes: preferredModes,
          interests,
          interest_categories: interestCategories,
        }),
      });
      setSaved(true);
      setDirty(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save:", err);
    }
    setSaving(false);
  };

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* Back button */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm transition-colors mb-8"
        style={{ color: "var(--a-text2)" }}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold mb-8" style={{ color: "var(--a-text)" }}>Settings</h1>

      <div className="flex gap-8">
        {/* Left nav */}
        <nav className="w-56 shrink-0">
          <div className="sticky top-10 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all text-left cursor-pointer"
                  style={isActive
                    ? { background: "var(--a-bg-el)", fontWeight: 600, color: "var(--a-text)" }
                    : { color: "var(--a-text2)" }
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right content */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {active === "profile" && (
                <SectionCard title="Profile" subtitle="Your account information.">
                  <div className="flex items-center gap-5 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-2xl font-bold shadow-sm">
                      {initial}
                    </div>
                    <div>
                      <p className="text-[15px] font-semibold" style={{ color: "var(--a-text)" }}>{displayName}</p>
                      <p className="text-sm" style={{ color: "var(--a-text2)" }}>{email}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium mb-1.5 block" style={{ color: "var(--a-text2)" }}>Display Name</label>
                      <div className="px-4 py-2.5 rounded-xl text-sm" style={{ background: "var(--a-bg-input)", color: "var(--a-text3)" }}>{displayName}</div>
                    </div>
                    <div>
                      <label className="text-xs font-medium mb-1.5 block" style={{ color: "var(--a-text2)" }}>Email</label>
                      <div className="px-4 py-2.5 rounded-xl text-sm" style={{ background: "var(--a-bg-input)", color: "var(--a-text3)" }}>{email}</div>
                    </div>
                  </div>
                </SectionCard>
              )}

              {active === "learning" && (
                <SectionCard title="Learning Preferences" subtitle="Customize how content is generated for you.">
                  <LearningPreferences
                    educationLevel={educationLevel}
                    learningGoal={learningGoal}
                    preferredModes={preferredModes}
                    onChangeEducation={(v) => { setEducationLevel(v); setDirty(true); }}
                    onChangeGoal={(v) => { setLearningGoal(v); setDirty(true); }}
                    onToggleMode={toggleMode}
                  />
                </SectionCard>
              )}

              {active === "interests" && (
                <SectionCard title="Interests" subtitle="We'll use these for relatable examples and analogies in your content.">
                  <InterestPicker
                    value={interestCategories}
                    onChange={(categories) => {
                      setInterestCategories(categories);
                      setInterests(flattenInterestCategories(categories));
                      setDirty(true);
                    }}
                  />
                </SectionCard>
              )}

              {active === "language" && (
                <SectionCard title="Language" subtitle="Choose your preferred display language.">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--a-text)" }}>Display Language</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--a-text2)" }}>
                        Switch between English and Chinese for the interface.
                      </p>
                    </div>
                    <LanguageToggle />
                  </div>
                </SectionCard>
              )}

              {active === "account" && (
                <SectionCard title="Account" subtitle="Manage your account settings.">
                  <div className="space-y-4">
                    <button
                      onClick={() => signOut({ redirectUrl: "/" })}
                      className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1.5 text-sm transition-colors"
                      style={{ color: "var(--a-text2)" }}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Dashboard
                    </Link>
                  </div>
                </SectionCard>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Floating save bar */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <motion.button
              onClick={handleSave}
              disabled={saving}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-full font-medium text-sm transition-all shadow-lg cursor-pointer"
              style={saved
                ? { background: "#10b981", color: "#fff" }
                : saving
                ? { background: "var(--a-bg-el)", color: "var(--a-text2)", cursor: "not-allowed" }
                : { background: "var(--a-text)", color: "var(--a-bg)" }
              }
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
              ) : saved ? (
                <><Check className="w-4 h-4" /> Saved</>
              ) : (
                <><Save className="w-4 h-4" /> Save Changes</>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl p-6" style={{ background: "var(--a-bg-card)", border: "1px solid var(--a-border)" }}>
      <h2 className="text-lg font-semibold mb-0.5" style={{ color: "var(--a-text)" }}>{title}</h2>
      {subtitle && <p className="text-sm mb-6" style={{ color: "var(--a-text2)" }}>{subtitle}</p>}
      {!subtitle && <div className="mb-6" />}
      {children}
    </section>
  );
}