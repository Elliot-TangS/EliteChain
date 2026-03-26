"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ScenarioSimulator } from "@/types/immersive-content";
import { playClick, playCorrect, playWrong, playComplete } from "@/lib/game-sounds";

interface Props {
  data: ScenarioSimulator;
  onComplete?: () => void;
}

export default function ScenarioSimulatorGame({ data, onComplete }: Props) {
  // Multi-step scenario support: if data has `scenarios` array, use multi-step flow
  // Otherwise fall back to single-step (original behavior)
  const scenarios = (data as ScenarioSimulator & { scenarios?: { situation: string; question: string; choices: { text: string; outcome: string; is_best: boolean; feedback?: string }[] }[] }).scenarios;     
  const isMultiStep = scenarios && scenarios.length > 0;

  // ── Multi-step state ──
  const [currentStep, setCurrentStep] = useState(0);
  const [stepAnswers, setStepAnswers] = useState<(number | null)[]>(
    isMultiStep ? new Array(scenarios!.length).fill(null) : []
  );
  const [showResults, setShowResults] = useState(false);

  // ── Single-step state (original) ──
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const completedRef = useRef(false);

  const hasSelected = selectedIdx !== null;

  // Single-step completion
  useEffect(() => {
    if (!isMultiStep && hasSelected && !completedRef.current) {
      completedRef.current = true;
      setTimeout(() => onComplete?.(), 1200);
    }
  }, [isMultiStep, hasSelected, onComplete]);

  const handleSingleChoice = (idx: number) => {
    if (hasSelected) return;
    data.choices[idx].is_best ? playCorrect() : playClick();
    setSelectedIdx(idx);
  };

  // ── Multi-step handlers ──
  const handleMultiChoice = (choiceIdx: number) => {
    if (!scenarios || stepAnswers[currentStep] !== null) return;
    const choice = scenarios[currentStep].choices[choiceIdx];
    choice.is_best ? playCorrect() : playWrong();

    const newAnswers = [...stepAnswers];
    newAnswers[currentStep] = choiceIdx;
    setStepAnswers(newAnswers);
  };

  const handleNextStep = () => {
    playClick();
    if (currentStep < scenarios!.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResults(true);
      if (!completedRef.current) {
        completedRef.current = true;
        playComplete();
        setTimeout(() => onComplete?.(), 1500);
      }
    }
  };

  // ── Multi-step render ──
  if (isMultiStep && scenarios) {
    const progress = showResults ? 100 : Math.round((currentStep / scenarios.length) * 100);
    const correctCount = stepAnswers.filter((ans, i) => ans !== null && scenarios[i].choices[ans].is_best).length;

    return (
      <div className="my-8 bg-[var(--l-game-bg)] rounded-2xl border border-[var(--l-game-card-border)] p-6">
        <p className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
          📖 {data.prompt}
        </p>

        {/* Progress bar */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-1.5 bg-[var(--l-game-card-hover)] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(to right, var(--l-accent-solid), var(--l-correct-text))" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
          <span className="text-xs font-medium text-[var(--l-text3)]">{progress}%</span>
        </div>

        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div
              key={`step-${currentStep}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step counter */}
              <p className="text-xs text-[var(--l-text3)] mb-3 font-medium">
                Step {currentStep + 1} of {scenarios.length}
              </p>

              {/* Situation card */}
              <div className="mb-4 p-4 bg-[var(--l-game-card)] rounded-xl border border-[var(--l-game-card-border)]">
                <p className="text-xs font-semibold text-[var(--l-text3)] uppercase tracking-wide mb-2">
                  Situation
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--l-text2)" }}>
                  {scenarios[currentStep].situation}
                </p>
                {scenarios[currentStep].question && (
                  <p className="text-sm font-semibold mt-3" style={{ color: "var(--l-text)" }}>
                    {scenarios[currentStep].question}
                  </p>
                )}
              </div>

              {/* Choice cards */}
              <div className="space-y-2.5">
                {scenarios[currentStep].choices.map((choice, idx) => {
                  const isSelected = stepAnswers[currentStep] === idx;
                  const isRevealed = stepAnswers[currentStep] !== null;
                  const isBest = choice.is_best;

                  let cardStyle: React.CSSProperties = {
                    background: "var(--l-game-card)",
                    borderColor: "var(--l-game-card-border)",
                    color: "var(--l-text2)",
                  };

                  if (isRevealed) {
                    if (isBest) {
                      cardStyle = {
                        background: "var(--l-correct-bg)",
                        borderColor: "var(--l-correct-border)",
                        color: "var(--l-correct-text)",
                      };
                    } else if (isSelected && !isBest) {
                      cardStyle = {
                        background: "var(--l-wrong-bg)",
                        borderColor: "var(--l-wrong-border)",
                        color: "var(--l-wrong-text)",
                      };
                    } else {
                      cardStyle = {
                        background: "var(--l-game-bg)",
                        borderColor: "var(--l-game-card-border)",
                        color: "var(--l-text3)",
                      };
                    }
                  }

                  return (
                    <motion.button
                      key={idx}
                      onClick={() => handleMultiChoice(idx)}
                      disabled={isRevealed}
                      animate={
                        isRevealed && isSelected && !isBest ? { x: [0, -4, 4, -2, 2, 0] } : {}
                      }
                      transition={{ duration: 0.4 }}
                      style={cardStyle}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        !isRevealed ? "cursor-pointer hover:border-[var(--l-border-strong)]" : "cursor-default"
                      }`}
                    >
                      <p className="text-sm font-semibold">{choice.text}</p>

                      {/* Feedback reveal */}
                      {isRevealed && isSelected && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          transition={{ duration: 0.3, delay: 0.1 }}
                          className="mt-2 pt-2 border-t border-current/10"
                        >
                          <p className="text-xs font-medium opacity-80">
                            {choice.feedback || choice.outcome}
                          </p>
                        </motion.div>
                      )}

                      {isRevealed && isBest && !isSelected && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                          className="mt-1 text-xs font-bold"
                          style={{ color: "var(--l-correct-text)" }}
                        >
                          ✓ Best choice
                        </motion.p>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Next button */}
              {stepAnswers[currentStep] !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 text-center"
                >
                  <button
                    onClick={handleNextStep}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer transition-colors"
                    style={{ background: "var(--l-accent-solid)" }}
                  >
                    {currentStep < scenarios.length - 1 ? "Next →" : "See Results"}
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            /* Results screen */
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-4"
            >
              <p className="text-lg font-bold text-[var(--l-text)] mb-2">
                {correctCount === scenarios.length ? "🎉 Perfect!" : correctCount >= scenarios.length / 2 ? "👏 Good Job!" : "📚 Keep Learning!"}
              </p>
              <p className="text-3xl font-bold mb-1" style={{ color: "var(--l-accent-text)" }}>
                {correctCount}/{scenarios.length}
              </p>
              <p className="text-xs text-[var(--l-text3)] mb-4">correct choices</p>

              {data.debrief && (
                <div className="mt-4 p-4 bg-[var(--l-game-card)] rounded-xl border border-[var(--l-game-card-border)] text-left">
                  <p className="text-xs font-bold text-[var(--l-text2)] uppercase tracking-wide mb-1">
                    Debrief
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--l-text2)" }}>
                    {data.debrief}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ── Single-step render (original behavior, preserved) ──
  return (
    <div className="my-8 bg-[var(--l-game-bg)] rounded-2xl border border-[var(--l-game-card-border)] p-6">
      <p className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: "var(--l-text)" }}>
        {data.prompt}
      </p>

      {/* Scenario story card */}
      <div className="mb-5 p-4 bg-[var(--l-game-card)] rounded-xl border border-[var(--l-game-card-border)]">
        <p className="text-xs font-semibold text-[var(--l-text3)] uppercase tracking-wide mb-2">
          Scenario
        </p>
        <p className="text-sm leading-relaxed" style={{ color: "var(--l-text2)" }}>
          {data.scenario}
        </p>
      </div>

      {/* Choice cards */}
      <div className="space-y-3">
        {data.choices.map((choice, idx) => {
          const isSelected = selectedIdx === idx;
          const isBest = choice.is_best;
          const showResult = hasSelected;

          let cardClasses = "bg-[var(--l-game-card)] border-[var(--l-game-card-border)] cursor-pointer";
          let cardColorStyle: React.CSSProperties = { color: "var(--l-text2)" };
          let hoverBorder = "hover:border-[var(--l-border-strong)]";

          if (showResult) {
            hoverBorder = "";
            if (isBest) {
              cardClasses = "";
              cardColorStyle = { background: "var(--l-correct-bg)", borderColor: "var(--l-correct-border)", color: "var(--l-correct-text)" };
            } else if (isSelected && !isBest) {
              cardClasses = "";
              cardColorStyle = { background: "var(--l-warn-bg)", borderColor: "var(--l-warn-border)", color: "var(--l-warn-label)" };
            } else {
              cardClasses = "bg-[var(--l-game-bg)] border-[var(--l-game-card-border)]";
              cardColorStyle = { color: "var(--l-text3)" };
            }
          } else if (isSelected) {
            hoverBorder = "";
            cardClasses = "bg-[var(--l-game-card-hover)] shadow-sm";
            cardColorStyle = { borderColor: "var(--l-border-strong)", color: "var(--l-text2)" };
          }

          return (
            <motion.button
              key={idx}
              onClick={() => handleSingleChoice(idx)}
              disabled={hasSelected}
              initial={false}
              animate={
                showResult && isSelected && !isBest
                  ? { x: [0, -4, 4, -2, 2, 0] }
                  : {}
              }
              transition={{ duration: 0.4 }}
              style={cardColorStyle}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${cardClasses} ${hoverBorder} ${
                !hasSelected ? "cursor-pointer" : "cursor-default"
              }`}
            >
              <p className="text-sm font-semibold">{choice.text}</p>

              {showResult && isSelected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                  className="mt-2 pt-2 border-t border-current/10"
                >
                  <p className="text-xs font-medium opacity-80">
                    {choice.outcome}
                  </p>
                </motion.div>
              )}

              {showResult && isBest && !isSelected && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mt-1 text-xs font-bold" style={{ color: "var(--l-correct-text)" }}
                >
                  Best choice
                </motion.p>
              )}

              {showResult && isBest && isSelected && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mt-1 text-xs font-bold" style={{ color: "var(--l-correct-text)" }}
                >
                  Correct -- best choice
                </motion.p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Debrief */}
      {hasSelected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-5 p-4 bg-[var(--l-game-card)] rounded-xl border border-[var(--l-game-card-border)]"
        >
          <p className="text-xs font-bold text-[var(--l-text2)] uppercase tracking-wide mb-1">
            Debrief
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--l-text2)" }}>
            {data.debrief}
          </p>
        </motion.div>
      )}
    </div>
  );
}
