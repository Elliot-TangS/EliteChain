"use client";

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// ── Types ────────────────────────────────────────────────────

export type NotificationType = "streak_risk" | "decay" | "milestone" | "mystery_reward" | "achievement" | "info";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  emoji?: string;
  duration?: number; // ms, default 5000
}

interface NotificationContextValue {
  notifications: AppNotification[];
  push: (n: Omit<AppNotification, "id">) => void;
  dismiss: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue>({
  notifications: [],
  push: () => {},
  dismiss: () => {},
});

export const useNotifications = () => useContext(NotificationContext);

// ── Anti-spam: max 2 visible at once ─────────────────────────

const MAX_VISIBLE = 2;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const counterRef = useRef(0);
  const dailyCountRef = useRef(0);
  const lastDayRef = useRef(new Date().toDateString());

  // Reset daily counter
  useEffect(() => {
    const today = new Date().toDateString();
    if (today !== lastDayRef.current) {
      dailyCountRef.current = 0;
      lastDayRef.current = today;
    }
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const push = useCallback((n: Omit<AppNotification, "id">) => {
    // Anti-spam: max 2 per day for push-style notifications
    if (["streak_risk", "decay"].includes(n.type) && dailyCountRef.current >= 2) return;
    if (["streak_risk", "decay"].includes(n.type)) dailyCountRef.current++;

    const id = `notif-${++counterRef.current}`;
    const notification: AppNotification = { ...n, id };

    setNotifications((prev) => {
      const next = [...prev, notification];
      // Keep only MAX_VISIBLE
      return next.slice(-MAX_VISIBLE);
    });

    // Auto-dismiss
    const duration = n.duration || 5000;
    setTimeout(() => dismiss(id), duration);
  }, [dismiss]);

  return (
    <NotificationContext.Provider value={{ notifications, push, dismiss }}>
      {children}
      <NotificationToasts />
    </NotificationContext.Provider>
  );
}

// ── Toast renderer ───────────────────────────────────────────

function NotificationToasts() {
  const { notifications, dismiss } = useNotifications();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: "360px" }}>
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="pointer-events-auto rounded-xl p-4 shadow-lg backdrop-blur-xl flex items-start gap-3"
            style={{
              background: getNotifBg(n.type),
              border: `1px solid ${getNotifBorder(n.type)}`,
            }}
          >
            <span className="text-xl shrink-0">{n.emoji || getDefaultEmoji(n.type)}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold" style={{ color: "#fff" }}>{n.title}</p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.7)" }}>{n.message}</p>
            </div>
            <button
              onClick={() => dismiss(n.id)}
              className="shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" style={{ color: "rgba(255,255,255,0.5)" }} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function getNotifBg(type: NotificationType): string {
  switch (type) {
    case "streak_risk": return "rgba(239,68,68,0.9)";
    case "decay": return "rgba(245,158,11,0.9)";
    case "milestone": return "rgba(99,102,241,0.9)";
    case "mystery_reward": return "rgba(139,92,246,0.9)";
    case "achievement": return "rgba(16,185,129,0.9)";
    default: return "rgba(30,30,30,0.9)";
  }
}

function getNotifBorder(type: NotificationType): string {
  switch (type) {
    case "streak_risk": return "rgba(239,68,68,0.3)";
    case "decay": return "rgba(245,158,11,0.3)";
    case "milestone": return "rgba(99,102,241,0.3)";
    case "mystery_reward": return "rgba(139,92,246,0.3)";
    case "achievement": return "rgba(16,185,129,0.3)";
    default: return "rgba(255,255,255,0.1)";
  }
}

function getDefaultEmoji(type: NotificationType): string {
  switch (type) {
    case "streak_risk": return "🔥";
    case "decay": return "🥀";
    case "milestone": return "🎯";
    case "mystery_reward": return "🎁";
    case "achievement": return "🏆";
    default: return "💡";
  }
}
