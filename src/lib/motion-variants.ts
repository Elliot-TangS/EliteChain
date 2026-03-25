import type { Variants } from "framer-motion";

/* ── Clean Apple-style motion & card utilities ── */

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

export const hoverLift = {
  whileHover: { y: -2, transition: { duration: 0.2, ease: "easeOut" } },
};

export const hoverScale = {
  whileHover: { scale: 1.02, transition: { duration: 0.2 } },
};

/** Clean card class — no backdrop-blur, just rounded + transition */
export const GLASS = "rounded-2xl transition-all duration-200";

/** Card style — clean solid bg */
export const glassStyle: React.CSSProperties = {
  background: "var(--a-bg-card)",
  borderWidth: 1,
  borderStyle: "solid",
  borderColor: "var(--a-border)",
};

/** Card hover style */
export const glassHoverStyle: React.CSSProperties = {
  background: "var(--a-bg-card)",
  borderColor: "var(--a-border-strong)",
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
};

export const viewportOnce = { once: true, margin: "-50px" as const };
