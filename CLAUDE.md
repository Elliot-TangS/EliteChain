# EliteChain — Project Guidelines

## Design Context

### Users
Students and professionals who upload academic PDFs and learn through AI-generated interactive content. Students want engaging, gamified experiences; professionals want efficient, trustworthy tools. Both expect a premium, modern interface that feels worth their time. The interface should evoke confidence in the AI's quality while making learning feel effortless and occasionally delightful.

### Brand Personality
**Premium, Smart, Playful.** High-end editorial feel (Apple) with smooth, purposeful motion (Framer) and moments of gamified delight (confetti, mini-games, progress rewards). The tone is confident but never cold — approachable expertise. Copy is concise and clear, never patronizing.

**References:** Apple.com (dark hero sections, editorial typography, parallax), Framer.com (glass cards, gradient orbs, smooth scroll animations), Duolingo (gamification patterns, reward moments only — not the illustration style).

**Anti-references:** Cluttered edtech dashboards, generic Bootstrap/Material UI templates, overly cute cartoon aesthetics, enterprise SaaS gray-on-gray.

### Aesthetic Direction
- **Theme:** Dark landing page, light-default app pages with dark mode toggle
- **Primary accent:** Indigo (#6366F1 → #4F46E5 gradient)
- **Neutrals:** Apple-inspired — #1D1D1F (text), #86868B (muted), #F5F5F7 (surface), #0A0A0B (dark bg)
- **Subject colors:** Blue (economics), Red (history), Purple (sociology), Green (biology)
- **Typography:** Inter (body, UI) + Space Grotesk (display, headings) — clean geometric pairing
- **Cards:** Solid backgrounds with subtle borders, no heavy backdrop-blur. `rounded-2xl` standard radius
- **Motion:** Subtle and purposeful — fadeInUp (0.4s), stagger (0.05s), hover lifts (-2px), cubic-bezier [0.25, 0.1, 0.25, 1]. No bouncy springs or excessive parallax
- **Glass pattern (landing):** `bg-zinc-900/50 backdrop-blur-xl border border-white/[0.08]`
- **Icons:** Lucide React, consistent 20-24px sizing
- **Spacing:** Tailwind defaults, generous padding (p-6 to p-8 on cards), section gaps of 24-32 (py-24 to py-32)

### Design Principles

1. **Content is king.** Every visual decision serves readability and comprehension. Decoration that doesn't aid understanding gets cut.
2. **Earn every pixel.** No gratuitous gradients, shadows, or animations. Each element must justify its presence.
3. **Dark for drama, light for focus.** Landing page sells with cinematic dark sections. Learning experience defaults to clean light mode. Both themes are first-class.
4. **Delight in doses.** Confetti, hover lifts, progress celebrations — earned through interaction, never ambient noise.
5. **Accessible by default.** WCAG AA minimum. 4.5:1 text contrast, 3:1 UI contrast, keyboard navigable, reduced-motion respected.

### Technical Tokens
- **Font vars:** `--font-inter`, `--font-space-grotesk`
- **Learn theme prefix:** `--l-` (bg, text, border, game, concept, etc.)
- **App theme prefix:** `--a-` (bg, text, border, glass, glow, chart, etc.)
- **Motion lib:** `framer-motion` — shared variants in `src/lib/motion-variants.ts`
- **Card utility:** `GLASS` class + `glassStyle`/`glassHoverStyle` objects
- **Shared animations:** `fadeInUp`, `staggerContainer`, `hoverLift`, `hoverScale`, `viewportOnce`
