"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import InterestPicker from "@/components/ui/InterestPicker";
import { flattenInterestCategories } from "@/lib/interests";

export interface KYSData {
  education_level: string;
  learning_goal: string;
  preferred_modes: string[];
  interests: string[];
  interest_categories: Record<string, string[]>;
  prior_knowledge: string;
}

interface KYSModalProps {
  onComplete: (data: KYSData) => void;
  onSkip: () => void;
  isInitialProfile: boolean; // if false, we might only ask prior knowledge
}

type Step = 1 | 2 | 3 | 4 | 5;

export default function KYSModal({ onComplete, onSkip, isInitialProfile }: KYSModalProps) {
  const [currentStep, setCurrentStep] = useState<Step>(isInitialProfile ? 1 : 5);

  const [data, setData] = useState<KYSData>({
    education_level: "",
    learning_goal: "",
    preferred_modes: [],
    interests: [],
    interest_categories: {},
    prior_knowledge: "",
  });

  const totalSteps = isInitialProfile ? 5 : 1;
  const displayStep = isInitialProfile ? currentStep : 1;

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => (prev + 1) as Step);
    } else {
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData = (key: keyof KYSData, value: any) => {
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

  const isStepValid = () => {
    switch (currentStep) {
      case 1: return !!data.education_level;
      case 2: return !!data.learning_goal;
      case 3: return data.preferred_modes.length > 0;
      case 4: return Object.values(data.interest_categories).some((arr) => arr.length > 0);
      case 5: return !!data.prior_knowledge;
      default: return false;
    }
  };

  const slideVariants = {
    enter: { x: 50, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -50, opacity: 0 },
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col font-sans overflow-hidden" style={{ background: "var(--a-bg)" }}>
      
      {/* Top Progress Bar */}
      <div className="w-full pt-12 pb-6 flex justify-center items-center gap-3">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div 
            key={i} 
            className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
              i + 1 === displayStep ? "bg-indigo-500 scale-125" :
              i + 1 < displayStep ? "bg-indigo-300" : ""
            }`}
            style={i + 1 > displayStep ? { background: "var(--a-border-strong)" } : undefined}
          />
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative w-full max-w-2xl mx-auto px-6 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="w-full h-full flex flex-col justify-center items-center"
          >

            {/* Step 1: Education Level */}
            {currentStep === 1 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🎓</div>
                <h2 className="text-3xl font-display font-bold text-[var(--a-text)] mb-8 text-center">What best describes you?</h2>
                
                <div className="w-full flex gap-3 flex-col">
                  {[
                    { id: "elementary", icon: "🎒", label: "Elementary School" },
                    { id: "middle", icon: "🏫", label: "Middle School" },
                    { id: "high", icon: "🎓", label: "High School" },
                    { id: "college", icon: "🏛️", label: "College / University" },
                    { id: "professional", icon: "💼", label: "Professional / Post-grad" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateData("education_level", opt.id)}
                      className={`w-full p-5 rounded-2xl border-2 flex items-center gap-4 text-left transition-all ${
                        data.education_level === opt.id
                          ? "border-indigo-400 bg-indigo-50"
                          : "border-[var(--a-border)] bg-[var(--a-bg-card)] hover:border-[var(--a-border-strong)]"
                      }`}
                    >
                      <span className="text-3xl">{opt.icon}</span>
                      <span className="text-lg font-bold text-[var(--a-text)]">{opt.label}</span>
                      {data.education_level === opt.id && <Check className="ml-auto text-indigo-500 w-6 h-6" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Learning Goal */}
            {currentStep === 2 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🎯</div>
                <h2 className="text-3xl font-display font-bold text-[var(--a-text)] mb-8 text-center">What&apos;s your goal with this document?</h2>
                
                <div className="w-full flex gap-3 flex-col">
                  {[
                    { id: "exam_prep", icon: "📝", label: "Exam Prep", desc: "Highlight definitions, generate quizzes" },
                    { id: "class_study", icon: "📚", label: "Class Study", desc: "Understand concepts, get background info" },
                    { id: "curiosity", icon: "✨", label: "Pure Curiosity", desc: "Fun facts, easy explanations, related topics" },
                    { id: "professional_use", icon: "🚀", label: "Work / Professional", desc: "Actionable summaries, real-world examples" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateData("learning_goal", opt.id)}
                      className={`w-full p-5 rounded-2xl border-2 flex items-center gap-4 text-left transition-all ${
                        data.learning_goal === opt.id
                          ? "border-indigo-400 bg-indigo-50"
                          : "border-[var(--a-border)] bg-[var(--a-bg-card)] hover:border-[var(--a-border-strong)]"
                      }`}
                    >
                      <span className="text-3xl">{opt.icon}</span>
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-[var(--a-text)] leading-tight">{opt.label}</span>
                        <span className="text-sm text-[var(--a-text2)] mt-1">{opt.desc}</span>
                      </div>
                      {data.learning_goal === opt.id && <Check className="ml-auto text-indigo-500 w-6 h-6" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Preferred Mode */}
            {currentStep === 3 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🧠</div>
                <h2 className="text-3xl font-display font-bold text-[var(--a-text)] mb-2 text-center">How do you prefer to learn?</h2>
                <p className="text-[var(--a-text2)] mb-8 font-medium">Select all that apply.</p>
                
                <div className="w-full grid grid-cols-2 gap-4">
                  {[
                    { id: "immersive_text", icon: "📖", label: "Reading Article" },
                    { id: "slides", icon: "📽️", label: "Viewing Slides" },
                    { id: "audio", icon: "🎧", label: "Listening to Audio" },
                    { id: "mindmap", icon: "🗺️", label: "Interactive Mindmaps" },
                  ].map((opt) => {
                    const isSelected = data.preferred_modes.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        onClick={() => toggleArrayItem("preferred_modes", opt.id)}
                        className={`w-full p-6 rounded-2xl border-2 flex flex-col items-center gap-3 text-center transition-all ${
                          isSelected
                          ? "border-indigo-400 bg-indigo-50"
                          : "border-[var(--a-border)] bg-[var(--a-bg-card)] hover:border-[var(--a-border-strong)]"
                        }`}
                      >
                        <span className="text-4xl mb-1">{opt.icon}</span>
                        <span className="text-[15px] font-bold text-[var(--a-text)] leading-tight">{opt.label}</span>
                        {isSelected && (
                          <div className="absolute top-3 right-3 bg-indigo-500 rounded-full p-0.5">
                            <Check className="text-white w-4 h-4" />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Interests */}
            {currentStep === 4 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">💡</div>
                <h2 className="text-3xl font-display font-bold text-[var(--a-text)] mb-2 text-center">What are your interests?</h2>
                <p className="text-[var(--a-text2)] mb-8 font-medium text-center">We&apos;ll use these to make examples and analogies just for you.</p>

                <div className="w-full max-h-[50vh] overflow-y-auto pr-1">
                  <InterestPicker
                    value={data.interest_categories}
                    onChange={(categories) => {
                      setData((prev) => ({
                        ...prev,
                        interest_categories: categories,
                        interests: flattenInterestCategories(categories),
                      }));
                    }}
                  />
                </div>
              </div>
            )}

            {/* Step 5: Prior Knowledge */}
            {currentStep === 5 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🔍</div>
                <h2 className="text-3xl font-display font-bold text-[var(--a-text)] mb-2 text-center">How well do you know this topic?</h2>
                <p className="text-[var(--a-text2)] mb-8 font-medium text-center">Helps us decide whether to skip the basics.</p>
                
                <div className="w-full flex gap-3 flex-col">
                  {[
                    { id: "brand_new", icon: "🌱", label: "Brand New to This", desc: "Start from scratch, explain everything." },
                    { id: "some_basics", icon: "🌿", label: "I Know the Basics", desc: "Focus on intermediate concepts." },
                    { id: "quite_familiar", icon: "🌳", label: "Quite Familiar", desc: "Skip the intro, give me deep dives & nuances." },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateData("prior_knowledge", opt.id)}
                      className={`w-full p-5 rounded-2xl border-2 flex items-center gap-4 text-left transition-all ${
                        data.prior_knowledge === opt.id
                          ? "border-indigo-400 bg-indigo-50"
                          : "border-[var(--a-border)] bg-[var(--a-bg-card)] hover:border-[var(--a-border-strong)]"
                      }`}
                    >
                      <span className="text-3xl">{opt.icon}</span>
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-[var(--a-text)] leading-tight">{opt.label}</span>
                        <span className="text-sm text-[var(--a-text2)] mt-1">{opt.desc}</span>
                      </div>
                      {data.prior_knowledge === opt.id && <Check className="ml-auto text-indigo-500 w-6 h-6" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Footer */}
      <div className="w-full pb-10 pt-4 px-8 max-w-2xl mx-auto flex items-center justify-between relative mt-auto">
        
        {/* Back Button */}
        <div className="w-24">
          {(currentStep > 1 && !(!isInitialProfile && currentStep === 5)) && (
            <button 
              onClick={handleBack}
              className="flex items-center gap-2 text-[var(--a-text3)] hover:text-[var(--a-text)] font-bold transition-colors"
            >
              <ArrowLeft className="w-5 h-5" /> Back
            </button>
          )}
        </div>

        {/* Skip Container (Absolute centered if needed, or flex layout tweak) */}
        <button 
          onClick={onSkip}
          className="text-[var(--a-text3)] hover:text-[var(--a-text2)] font-medium text-sm transition-colors absolute left-1/2 -translate-x-1/2 bottom-8 mb-[-12px] underline-offset-4 hover:underline"
        >
          Skip for now
        </button>

        {/* Next/Finish Button */}
        <button
          onClick={handleNext}
          disabled={!isStepValid()}
          className={`px-8 py-3.5 rounded-full font-bold text-lg transition-all ${
            isStepValid()
              ? "active:scale-95"
              : "cursor-not-allowed"
          }`}
          style={isStepValid()
            ? { background: "var(--a-text)", color: "var(--a-bg)" }
            : { background: "var(--a-border)", color: "var(--a-text3)" }
          }
        >
          {currentStep === 5 ? "Start Learning 🚀" : "Next \u2192"}
        </button>
        
      </div>
    </div>
  );
}
