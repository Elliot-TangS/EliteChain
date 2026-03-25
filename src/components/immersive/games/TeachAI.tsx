"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playCorrect, playComplete } from "@/lib/game-sounds";
import type { TeachAI as TeachAIData } from "@/types/immersive-content";

interface TeachAIProps {
  data: TeachAIData;
  onComplete?: () => void;
}

interface Message {
  role: "user" | "ai";
  text: string;
}

const AI_QUESTIONS = [
  "Hmm, can you explain that in simpler terms?",
  "Wait, why does that happen exactly?",
  "Oh interesting! But how does that connect to what you said before?",
  "I think I get it... but what would happen if that wasn't the case?",
  "Could you give me an example to help me understand?",
];

export default function TeachAI({ data, onComplete }: TeachAIProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: `Hi! I'm trying to learn about "${data.topic}". Can you teach me?` },
  ]);
  const [input, setInput] = useState("");
  const [exchangeCount, setExchangeCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const chatRef = useRef<HTMLDivElement>(null);
  const maxExchanges = data.max_exchanges || 5;

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || finished) return;
    playClick();

    const newMessages: Message[] = [...messages, { role: "user", text: trimmed }];
    const newCount = exchangeCount + 1;
    setExchangeCount(newCount);
    setInput("");

    if (newCount >= maxExchanges) {
      // Evaluate and finish
      const allUserText = newMessages.filter((m) => m.role === "user").map((m) => m.text).join(" ").toLowerCase();
      const criteriaMatched = data.evaluation_criteria.map((c) => {
        const keywords = c.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
        return keywords.some((kw) => allUserText.includes(kw));
      });
      const matched = criteriaMatched.filter(Boolean).length;
      const total = Math.min(100, matched * (data.scoring?.per_criteria_met || 25) + (data.scoring?.teaching_quality_bonus || 10));

      newMessages.push({
        role: "ai",
        text: total >= 75
          ? `Wow, I think I really understand ${data.topic} now! You're a great teacher! 🎉`
          : total >= 50
          ? `Thanks! I learned a lot, though I still have some questions about ${data.topic}.`
          : `I appreciate you trying to teach me! I think I need to study ${data.topic} more though.`,
      });

      setScore(total);
      setFinished(true);
      playCorrect();
      setTimeout(() => { playComplete(); onComplete?.(); }, 600);
    } else {
      // AI asks a follow-up
      const aiQ = AI_QUESTIONS[newCount % AI_QUESTIONS.length];
      newMessages.push({ role: "ai", text: aiQ });
    }

    setMessages(newMessages);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="my-8 rounded-2xl p-6 transition-colors duration-300" style={{ background: "var(--l-game-bg)", border: "1px solid var(--l-game-border)" }}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-bold flex items-center gap-2" style={{ color: "var(--l-text)" }}>
          🎓 Teach Mode
        </p>
        {!finished && (
          <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: "var(--l-game-card)", color: "var(--l-text2)" }}>
            {exchangeCount}/{maxExchanges}
          </span>
        )}
      </div>

      {/* Chat area */}
      <div
        ref={chatRef}
        className="rounded-xl p-4 mb-4 space-y-3 overflow-y-auto"
        style={{ background: "var(--l-game-card)", border: "1px solid var(--l-game-card-border)", maxHeight: "280px" }}
      >
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className="max-w-[80%] rounded-xl px-4 py-2.5 text-sm"
                style={{
                  background: msg.role === "user" ? "var(--l-concept-accent)" : "var(--l-game-bg)",
                  color: msg.role === "user" ? "var(--l-btn-primary-text)" : "var(--l-text)",
                  border: msg.role === "ai" ? "1px solid var(--l-game-card-border)" : undefined,
                }}
              >
                {msg.role === "ai" && <span className="text-xs font-bold block mb-1" style={{ color: "var(--l-text3)" }}>🤖 AI Student</span>}
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input */}
      {!finished ? (
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Teach the AI student..."
            className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
            style={{ background: "var(--l-game-card)", color: "var(--l-text)", border: "2px solid var(--l-game-card-border)" }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="px-5 py-3 rounded-xl font-bold text-sm transition-all shrink-0"
            style={{
              background: input.trim() ? "var(--l-concept-accent)" : "var(--l-game-card)",
              color: input.trim() ? "var(--l-btn-primary-text)" : "var(--l-text4)",
            }}
          >
            Send
          </button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-4">
            <p className="text-3xl font-bold mb-1" style={{ color: "var(--l-text)" }}>{score}/100</p>
            <p className="text-sm" style={{ color: "var(--l-text2)" }}>Teaching Score</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold mb-2" style={{ color: "var(--l-text2)" }}>Evaluation criteria:</p>
            {data.evaluation_criteria.map((c, i) => {
              const allUserText = messages.filter((m) => m.role === "user").map((m) => m.text).join(" ").toLowerCase();
              const keywords = c.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
              const met = keywords.some((kw) => allUserText.includes(kw));
              return (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg p-2 text-xs"
                  style={{
                    background: met ? "var(--l-correct-bg)" : "var(--l-game-card)",
                    border: `1px solid ${met ? "var(--l-correct-border)" : "var(--l-game-card-border)"}`,
                  }}
                >
                  <span>{met ? "✓" : "○"}</span>
                  <span style={{ color: "var(--l-text)" }}>{c}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
