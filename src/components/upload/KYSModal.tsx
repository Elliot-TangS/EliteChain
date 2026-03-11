"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";

export interface KYSData {
  education_level: string;
  learning_goal: string;
  preferred_modes: string[];
  interests: string[];
  prior_knowledge: string;
}

interface KYSModalProps {
  onComplete: (data: KYSData) => void;
  onSkip: () => void;
  isInitialProfile: boolean; // if false, we might only ask prior knowledge
}

type Step = 1 | 2 | 3 | 4 | 5;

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

export default function KYSModal({ onComplete, onSkip, isInitialProfile }: KYSModalProps) {
  const [currentStep, setCurrentStep] = useState<Step>(isInitialProfile ? 1 : 5);
  
  const [data, setData] = useState<KYSData>({
    education_level: "",
    learning_goal: "",
    preferred_modes: [],
    interests: [],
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
      case 4: return data.interests.length > 0;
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
    <div className="fixed inset-0 z-[100] bg-[#FFFAF5] flex flex-col font-sans overflow-hidden">
      
      {/* Top Progress Bar */}
      <div className="w-full pt-12 pb-6 flex justify-center items-center gap-3">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div 
            key={i} 
            className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
              i + 1 === displayStep ? "bg-brand-coral-500 scale-125" : 
              i + 1 < displayStep ? "bg-brand-coral-300" : "bg-gray-200"
            }`}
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
                <h2 className="text-3xl font-display font-bold text-gray-900 mb-8 text-center">What best describes you?</h2>
                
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
                          ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm transform scale-[1.02]" 
                          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-3xl">{opt.icon}</span>
                      <span className="text-lg font-bold text-gray-800">{opt.label}</span>
                      {data.education_level === opt.id && <Check className="ml-auto text-brand-coral-500 w-6 h-6" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Learning Goal */}
            {currentStep === 2 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🎯</div>
                <h2 className="text-3xl font-display font-bold text-gray-900 mb-8 text-center">What&apos;s your goal with this document?</h2>
                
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
                          ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm transform scale-[1.02]" 
                          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-3xl">{opt.icon}</span>
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-gray-800 leading-tight">{opt.label}</span>
                        <span className="text-sm text-gray-500 mt-1">{opt.desc}</span>
                      </div>
                      {data.learning_goal === opt.id && <Check className="ml-auto text-brand-coral-500 w-6 h-6" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Preferred Mode */}
            {currentStep === 3 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🧠</div>
                <h2 className="text-3xl font-display font-bold text-gray-900 mb-2 text-center">How do you prefer to learn?</h2>
                <p className="text-gray-500 mb-8 font-medium">Select all that apply.</p>
                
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
                            ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm transform scale-[1.02]" 
                            : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <span className="text-4xl mb-1">{opt.icon}</span>
                        <span className="text-[15px] font-bold text-gray-800 leading-tight">{opt.label}</span>
                        {isSelected && (
                          <div className="absolute top-3 right-3 bg-brand-coral-500 rounded-full p-0.5">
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
                <h2 className="text-3xl font-display font-bold text-gray-900 mb-2 text-center">What are your interests?</h2>
                <p className="text-gray-500 mb-8 font-medium text-center">We&apos;ll use these to make examples and analogies just for you.</p>
                
                <div className="flex flex-wrap justify-center gap-3 max-w-[90%]">
                  {INTEREST_TAGS.map((tag) => {
                    const isSelected = data.interests.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        onClick={() => toggleArrayItem("interests", tag.id)}
                        className={`px-4 py-2.5 rounded-full border-2 text-[15px] font-bold transition-all flex items-center gap-2 ${
                          isSelected 
                            ? "border-brand-coral-500 bg-[#FFF0EB] text-brand-coral-700 shadow-sm transform scale-105" 
                            : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                        }`}
                      >
                        <span>{tag.emoji}</span>
                        {tag.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Step 5: Prior Knowledge */}
            {currentStep === 5 && (
              <div className="w-full flex flex-col items-center">
                <div className="text-4xl mb-4">🔍</div>
                <h2 className="text-3xl font-display font-bold text-gray-900 mb-2 text-center">How well do you know this topic?</h2>
                <p className="text-gray-500 mb-8 font-medium text-center">Helps us decide whether to skip the basics.</p>
                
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
                          ? "border-brand-coral-500 bg-[#FFF0EB] shadow-sm transform scale-[1.02]" 
                          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-3xl">{opt.icon}</span>
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-gray-800 leading-tight">{opt.label}</span>
                        <span className="text-sm text-gray-500 mt-1">{opt.desc}</span>
                      </div>
                      {data.prior_knowledge === opt.id && <Check className="ml-auto text-brand-coral-500 w-6 h-6" />}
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
              className="flex items-center gap-2 text-gray-400 hover:text-gray-700 font-bold transition-colors"
            >
              <ArrowLeft className="w-5 h-5" /> Back
            </button>
          )}
        </div>

        {/* Skip Container (Absolute centered if needed, or flex layout tweak) */}
        <button 
          onClick={onSkip}
          className="text-gray-400 hover:text-gray-600 font-medium text-sm transition-colors absolute left-1/2 -translate-x-1/2 bottom-8 mb-[-12px] underline-offset-4 hover:underline"
        >
          Skip for now
        </button>

        {/* Next/Finish Button */}
        <button
          onClick={handleNext}
          disabled={!isStepValid()}
          className={`px-8 py-3.5 rounded-full font-bold text-lg transition-all shadow-md ${
            isStepValid()
              ? "bg-brand-coral-500 text-white hover:bg-brand-coral-600 hover:shadow-lg transform active:scale-95"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          {currentStep === 5 ? "Start Learning 🚀" : "Next \u2192"}
        </button>
        
      </div>
    </div>
  );
}
