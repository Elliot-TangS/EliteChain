"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const COOKIE_CONSENT_KEY = "elitechain_cookie_consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const save = (accepted: boolean) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ accepted, date: new Date().toISOString() }));
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ type: "spring", damping: 26, stiffness: 340 }}
          className="fixed bottom-5 right-5 z-[999] w-[340px]"
        >
          <div className="bg-[#1D1D1F]/95 backdrop-blur-xl rounded-2xl border border-white/[0.08] shadow-2xl shadow-black/25 overflow-hidden">
            {/* Top gradient accent */}
            <div className="h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

            <div className="p-4">
              {/* Header row */}
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-400/10 flex items-center justify-center">
                  <span className="text-base">🍪</span>
                </div>
                <p className="text-[14px] font-semibold text-white">Cookie Notice</p>
              </div>

              {/* Description */}
              <p className="text-[12.5px] text-white/45 leading-relaxed mb-4">
                We use essential cookies for login and functional cookies to save your learning progress.
              </p>

              {/* Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  onClick={() => save(true)}
                  whileTap={{ scale: 0.96 }}
                  className="py-2 rounded-xl bg-white text-[#1D1D1F] text-[13px] font-semibold hover:bg-white/90 transition-colors cursor-pointer"
                >
                  Got it
                </motion.button>
                <motion.button
                  onClick={() => save(false)}
                  whileTap={{ scale: 0.96 }}
                  className="py-2 rounded-xl bg-white/[0.07] text-white/50 text-[13px] font-medium hover:bg-white/[0.12] hover:text-white/70 transition-colors cursor-pointer"
                >
                  Decline
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
