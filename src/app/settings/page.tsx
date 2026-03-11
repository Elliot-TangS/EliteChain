"use client";

import React, { useState, useEffect } from "react";
import TopNav from "@/components/landing/TopNav";
import { motion } from "framer-motion";
import { Check, Save, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

const EDUCATION_OPTIONS = [
  { id: "elementary", icon: "🎒", label: "Elementary School" },
  { id: "middle", icon: "🏫", label: "Middle School" },
  { id: "high", icon: "🎓", label: "High School" },
  { id: "college", icon: "🏛️", label: "College / University" },
  { id: "professional", icon: "💼", label: "Professional / Post-grad" },
];

const GOAL_OPTIONS = [
  { id: "exam_prep", icon: "📝", label: "Exam Prep", desc: "Highlight definitions, generate quizzes" },
  { id: "class_study", icon: "📚", label: "Class Study", desc: "Understand concepts, get background info" },
  { id: "curiosity", icon: "✨", label: "Pure Curiosity", desc: "Fun facts, easy explanations, related topics" },
  { id: "professional_use", icon: "🚀", label: "Work / Professional", desc: "Actionable summaries, real-world examples" },
];

const MODE_OPTIONS = [
  { id: "immersive_text", icon: "📖", label: "Reading Article" },
  { id: "slides", icon: "📽️", label: "Viewing Slides" },
  { id: "audio", icon: "🎧", label: "Listening to Audio" },
  { id: "mindmap", icon: "🗺️", label: "Interactive Mindmaps" },
];

const INTEREST_TAGS = [
  { id: "soccer", label: "Soccer", emoji: "⚽" },
  { id: "basketball", label: "Basketball", emoji: "🏀" },
  { id: "gaming", label: "Gaming", emoji: "🎮" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "movies", label: "Movies", emoji: "🎬" },
  { id: "cooking", label: "Cooking", emoji: "🍳" },
  { id: "tech", label: "Technology", emoji: "💻" },
  { id: "social", label: "Social Media", emoji: "📱" },
  { id: "travel", label: "Travel", emoji: "✈️" },
  { id: "business", label: "Business", emoji: "💰" },
  { id: "art", label: "Art", emoji: "🎨" },
  { id: "fiction", label: "Fiction Books", emoji: "📚" },
  { id: "science", label: "Science", emoji: "🔬" },
  { id: "fitness", label: "Fitness", emoji: "🏋️" },
  { id: "animals", label: "Animals", emoji: "🐾" },
];

interface KYSData {
  education_level: string;
  learning_goal: string;
  preferred_modes: string[];
  interests: string[];
}

export default function SettingsPage() {
  const [data, setData] = useState<KYSData>({
    education_level: "",
    learning_goal: "",
    preferred_modes: [],
    interests: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchKYS = async () => {
      try {
        const res = await fetch("/api/user/kys");
        if (res.ok) {
          const { kys } = await res.json();
          if (kys) {
            setData({
              education_level: kys.education_level || "",
              learning_goal: kys.learning_goal || "",
              preferred_modes: kys.preferred_modes || [],
              interests: kys.interests || [],
            });
          }
        }
      } catch (err) {
        console.warn("Failed to load KYS:", err);
      }
      setLoading(false);
    };
    fetchKYS();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/user/kys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save:", err);
    }
    setSaving(false);
  };

  const updateData = (key: keyof KYSData, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const toggleArrayItem = (key: "preferred_modes" | "interests", value: string) => {
    setData((prev) => {
      const arr = prev[key];
      if (arr.includes(value)) {
        return { ...prev, [key]: arr.filter((item) => item !== value) };
      } else {
        return { ...prev, [key]: [...arr, value] };
      }
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-brand-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-coral-500 animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-brand-white relative flex flex-col font-sans">
      <TopNav />

      <div className="w-full max-w-3xl mx-auto pt-28 px-6 md:px-12 pb-20">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <Link
            href="/upload"
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-display font-bold text-3xl text-text-dark">Learning Preferences</h1>
            <p className="text-text-gray mt-1">Customize how we personalize your learning experience.</p>
          </div>
        </div>

        <div className="space-y-10">
          {/* Section 1: Education Level */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">🎓</span>
              <h2 className="text-xl font-bold text-gray-900">Education Level</h2>
            </div>
            <div className="space-y-3">
              {EDUCATION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => updateData("education_level", opt.id)}
                  className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 text-left transition-all ${
                    data.education_level === opt.id
                      ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm"
                      : "border-gray-150 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <span className="text-base font-bold text-gray-800">{opt.label}</span>
                  {data.education_level === opt.id && <Check className="ml-auto text-brand-coral-500 w-5 h-5" />}
                </button>
              ))}
            </div>
          </section>

          {/* Section 2: Learning Goal */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">🎯</span>
              <h2 className="text-xl font-bold text-gray-900">Learning Goal</h2>
            </div>
            <div className="space-y-3">
              {GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => updateData("learning_goal", opt.id)}
                  className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 text-left transition-all ${
                    data.learning_goal === opt.id
                      ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm"
                      : "border-gray-150 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <div className="flex flex-col">
                    <span className="text-base font-bold text-gray-800">{opt.label}</span>
                    <span className="text-sm text-gray-500">{opt.desc}</span>
                  </div>
                  {data.learning_goal === opt.id && <Check className="ml-auto text-brand-coral-500 w-5 h-5" />}
                </button>
              ))}
            </div>
          </section>

          {/* Section 3: Preferred Modes */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🧠</span>
              <h2 className="text-xl font-bold text-gray-900">Preferred Learning Modes</h2>
            </div>
            <p className="text-gray-500 text-sm mb-6 ml-10">Select all that apply.</p>
            <div className="grid grid-cols-2 gap-4">
              {MODE_OPTIONS.map((opt) => {
                const isSelected = data.preferred_modes.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    onClick={() => toggleArrayItem("preferred_modes", opt.id)}
                    className={`relative p-5 rounded-xl border-2 flex flex-col items-center gap-3 text-center transition-all ${
                      isSelected
                        ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm"
                        : "border-gray-150 bg-white hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-3xl">{opt.icon}</span>
                    <span className="text-sm font-bold text-gray-800">{opt.label}</span>
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-brand-coral-500 rounded-full p-0.5">
                        <Check className="text-white w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 4: Interests */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">💡</span>
              <h2 className="text-xl font-bold text-gray-900">Your Interests</h2>
            </div>
            <p className="text-gray-500 text-sm mb-6 ml-10">
              We use these to create examples and analogies just for you.
            </p>
            <div className="flex flex-wrap gap-3">
              {INTEREST_TAGS.map((tag) => {
                const isSelected = data.interests.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => toggleArrayItem("interests", tag.id)}
                    className={`px-4 py-2.5 rounded-full border-2 text-sm font-bold transition-all flex items-center gap-2 ${
                      isSelected
                        ? "border-brand-coral-500 bg-[#FFF0EB] text-brand-coral-700 shadow-sm"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <span>{tag.emoji}</span>
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Save Button */}
        <div className="sticky bottom-6 mt-10 flex justify-center">
          <motion.button
            onClick={handleSave}
            disabled={saving}
            whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-3 px-10 py-4 rounded-full font-bold text-lg shadow-lg transition-all ${
              saved
                ? "bg-green-500 text-white"
                : saving
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-brand-coral-500 text-white hover:bg-brand-coral-600 hover:shadow-xl"
            }`}
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Saving...
              </>
            ) : saved ? (
              <>
                <Check className="w-5 h-5" /> Saved!
              </>
            ) : (
              <>
                <Save className="w-5 h-5" /> Save Preferences
              </>
            )}
          </motion.button>
        </div>
      </div>
    </main>
  );
}
