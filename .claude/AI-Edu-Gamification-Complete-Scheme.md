# AI + Edu Gamification — Complete Architecture & Implementation Scheme

> **Based on Octalysis Framework + Self-Determination Theory + Flow Theory**
>
> Data Models | AI Prompts | Session Algorithm | 15 Interaction Specs | Gamification State Machine | Error System | Recommendation Engine

---

## Table of Contents

1. [Design Philosophy & Core Problem](#1-design-philosophy--core-problem)
2. [System Architecture](#2-system-architecture)
3. [Data Models](#3-data-models)
4. [User Journey & Phase Engine](#4-user-journey--phase-engine)
5. [Octalysis 8 Core Drives — Product Mapping](#5-octalysis-8-core-drives--product-mapping)
6. [Interaction Types — Complete Specification (15 types)](#6-interaction-types--complete-specification)
7. [Session Generation Algorithm](#7-session-generation-algorithm)
8. [AI Prompt Templates](#8-ai-prompt-templates)
9. [Gamification State Machine](#9-gamification-state-machine)
10. [The Addiction Core Loop](#10-the-addiction-core-loop)
11. [Error Review & Spaced Repetition (举一反三)](#11-error-review--spaced-repetition)
12. [Personalized Recommendation Engine](#12-personalized-recommendation-engine)
13. [Notification & Trigger System](#13-notification--trigger-system)
14. [White Hat vs Black Hat Balance](#14-white-hat-vs-black-hat-balance)
15. [Metrics & Analytics](#15-metrics--analytics)
16. [Implementation Roadmap (16 weeks)](#16-implementation-roadmap)

---

## 1. Design Philosophy & Core Problem

**The Problem:** Traditional EdTech products rely on quiz-based interactions that feel like homework. Users complete a session and never return. Your current interactions (Quick Poll, Flip Cards, Fill-in-Blank, Slider Guess, Kahoot Quiz) are all **CONSUMPTION** interactions — the user picks from pre-made options. There is zero creativity. This is why it doesn't feel like a game.

**The Solution:** Don't add game elements to education. Instead, understand WHY games are addictive, then build education on top of those psychological mechanisms. Game elements (points, badges) are just the shell. Core Drives are the engine.

**Three Theoretical Foundations:**

| Theory | Core Insight | Application |
|--------|-------------|-------------|
| **Octalysis** (Yu-kai Chou) | 8 Core Drives behind all human motivation | Every feature must serve at least 1 Core Drive |
| **Self-Determination Theory** (Deci & Ryan) | Autonomy + Competence + Relatedness = intrinsic motivation | Users choose paths, feel growth, connect with peers |
| **Flow Theory** (Csikszentmihalyi) | Challenge must match skill for deep engagement | AI calibrates difficulty to 65-75% accuracy sweet spot |

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Client)                     │
│  Session Player | Interaction Renderer | Gamification UI │
│  Knowledge Garden | Skill Tree | Streak Dashboard        │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API / WebSocket
┌──────────────────────▼──────────────────────────────────┐
│                  SESSION ENGINE (Backend)                 │
│  Session Blueprint Generator | Difficulty Calibrator      │
│  Interaction Sequencer | Reward Scheduler                │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                   AI LAYER (LLM API)                     │
│  Content Extractor | Interaction Generator               │
│  Feedback Generator | Error Analyzer                     │
│  Explain-Back Evaluator | Concept Linker                 │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                 GAMIFICATION ENGINE                       │
│  XP/Mastery Calculator | Streak Manager                  │
│  Decay Scheduler | Reward Randomizer                     │
│  Achievement Evaluator | Phase Detector                  │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                   DATA LAYER (DB)                         │
│  User Profile | Learning State | Content Graph           │
│  Session History | Error Log | Gamification State        │
└─────────────────────────────────────────────────────────┘
```

**Core Principle:** AI Layer generates raw learning content. Session Engine wraps it with gamification. Frontend renders interactions. Gamification Engine maintains persistent state across sessions.

---

## 3. Data Models

### 3.1 User Profile

```json
{
  "id": "UUID",
  "kys_data": {
    "learning_style": "visual | reading | kinesthetic | auditory",
    "difficulty_pref": "easy | medium | hard | adaptive",
    "prior_knowledge": { "topic_id": "0-100 score" },
    "language": "string",
    "metaphor_domain": "tech | business | sports | daily_life",
    "session_length_pref": "5 | 10 | 15 (minutes)"
  },
  "gamification_state": {
    "xp": 0,
    "level": 1,
    "streak_days": 0,
    "streak_last_date": "date",
    "total_concepts_mastered": 0,
    "total_study_minutes": 0,
    "cards_collected": [],
    "achievements": [],
    "current_phase": "discovery | onboarding | scaffolding | endgame"
  }
}
```

### 3.2 Content Graph

```json
{
  "source_file_id": "UUID",
  "topics": [
    {
      "id": "UUID",
      "title": "WEP Encryption",
      "parent_id": "UUID | null",
      "concepts": [
        {
          "id": "UUID",
          "text": "core definition text",
          "importance": "core | supporting | bonus",
          "relationships": [
            { "target_concept_id": "UUID", "relation_type": "prerequisite | related | contrast" }
          ],
          "facts": [
            { "text": "fun fact text", "type": "fun_fact | real_world | analogy" }
          ],
          "common_errors": [
            { "misconception": "student thinks X", "correction": "actually Y because Z" }
          ]
        }
      ],
      "mastery_score": 0,
      "decay_rate": 0.05,
      "last_reviewed": "datetime",
      "status": "locked | available | in_progress | mastered"
    }
  ]
}
```

### 3.3 Session Record

```json
{
  "id": "UUID",
  "user_id": "UUID",
  "started_at": "datetime",
  "ended_at": "datetime",
  "topic_id": "UUID",
  "interactions": [
    {
      "interaction_type": "one of 15 types",
      "concept_id": "UUID",
      "category": "consume | apply | create",
      "is_correct": "boolean | null",
      "time_spent_sec": 12,
      "difficulty": 3,
      "hint_used": false,
      "user_response": "any"
    }
  ],
  "session_stats": {
    "accuracy": 0.72,
    "avg_difficulty": 2.8,
    "interaction_diversity": 7,
    "consume_ratio": 0.30,
    "apply_ratio": 0.40,
    "create_ratio": 0.30
  },
  "rewards_earned": [
    { "type": "xp | card | achievement | mystery", "value": "any" }
  ]
}
```

---

## 4. User Journey & Phase Engine

The system automatically detects which phase the user is in and adjusts the experience.

| Phase | Trigger | Session Design | Core Drives | Duration |
|-------|---------|---------------|-------------|----------|
| **Discovery** | First visit | Demo, social proof, mission statement | CD1 + CD7 | 1 session |
| **Onboarding** | First upload done | 60% Consume, 30% Apply, 10% Create. Easy. Lots of positive feedback. | CD2 + CD7 + CD1 | Sessions 1-3 |
| **Early Scaffolding** | 3+ sessions, accuracy > 50% | 40% Consume, 40% Apply, 20% Create. Introduce streaks. | CD2 + CD3 + CD6 | Week 1-2 |
| **Deep Scaffolding** | 5+ concepts mastered, streak > 3 | 25% Consume, 40% Apply, 35% Create. Full adaptation. | CD3 + CD5 + CD6 + CD8 | Week 2-8 |
| **Endgame** | 80%+ content mastered | 20% Consume, 30% Apply, 50% Create. Teach mode, mentoring. | CD1 + CD3 + CD4 + CD5 | Week 8+ |

### Phase Detection Algorithm

```python
def detect_phase(user, content_graph):
    total = len(content_graph.concepts)
    mastered = len([c for c in content_graph.concepts if c.mastery >= 80])
    ratio = mastered / total
    sessions = len(user.session_history)

    if sessions == 0:       return "discovery"
    if sessions <= 3:       return "onboarding"
    if ratio < 0.15:        return "early_scaffolding"
    if ratio < 0.80:        return "deep_scaffolding"
    return "endgame"
```

---

## 5. Octalysis 8 Core Drives — Product Mapping

### 5.1 CD1: Epic Meaning & Calling

> Users believe they are part of something bigger. This is WHY they start and WHY they stay.

**Product Features:**
- **Upload Moment:** Show "You're about to master [Subject] — only 3% of people truly understand this material. Let's change that."
- **Learning Narrative:** Every session has a story arc. "Chapter 1: The Foundations" feels different from "Question 1 of 20."
- **Community Mission:** "Together, our users have mastered 1.2M concepts this week." Show collective progress.
- **Humanity Hero:** "You've learned 847 concepts — that's equivalent to reading 12 textbooks."

### 5.2 CD2: Development & Accomplishment

> The internal drive for progress, skill mastery, and overcoming challenges. Key: badges without challenge are meaningless.

**Product Features:**
- **Mastery Score (not quiz score):** Show knowledge mastery % per topic, not points. "You've mastered 73% of WLAN Security" > "Score: 73."
- **Skill Tree Visualization:** Tech-tree of all topics. Locked nodes create desire (CD6). Completed nodes glow.
- **Progressive Difficulty:** AI calibrates — 3 right → increase difficulty. 2 wrong → offer hints before dropping.
- **Boss Fights:** After every major topic, a comprehensive challenge. Passing unlocks the next chapter with ceremony.
- **Win-State Ceremonies:** Confetti, satisfying sound, "MASTERED" badge — the dopamine hit of leveling up.

### 5.3 CD3: Empowerment of Creativity & Feedback

> Users are engaged in a creative process with immediate feedback. This is the Evergreen Mechanic — the brain entertains itself. Think Legos, Minecraft, not multiple choice.

> ⚠️ **THIS IS WHERE MOST EDTECH FAILS.** Your current interactions are all CONSUMPTION. To be addictive, you MUST add CREATION interactions where the user builds, arranges, connects, or explains.

**Product Features:**
- **Concept Map Builder:** User drags and connects concepts. AI evaluates connections.
- **Explain-Back:** User types/records an explanation. AI evaluates depth.
- **Scenario Builder:** "Configure a secure wireless network." See results in real-time.
- **Teach Mode:** User explains to an AI student who asks follow-up questions.
- **Remix:** User can rearrange, rewrite, or annotate generated content.

### 5.4 CD4: Ownership & Possession

> When users feel they own something, they want to improve it. Time invested = emotional investment.

**Product Features:**
- **Knowledge Garden:** Persistent visual space that grows as user learns. Returning daily waters the garden.
- **Customizable Avatar/Profile:** More learning = more customization unlocked.
- **My Notes Layer:** User annotations persist and become part of THEIR version.
- **Knowledge Card Collection:** Collect cards per mastered concept. Rarity tiers (common, rare, legendary).
- **Study Deck Builder:** Users curate their own review deck.

### 5.5 CD5: Social Influence & Relatedness

> Mentorship, social acceptance, competition, and belonging.

**Product Features:**
- **Study Rooms:** Users studying same material see each other's progress.
- **Social Proof:** "42 people are studying WLAN Security right now."
- **Mentor/Student Pairing:** Advanced users help beginners.
- **Challenge Friends:** "I just mastered WPA3. Think you can beat my score?"
- **Relatedness:** AI personalizes metaphors by user's field (CS student → tech metaphors).

### 5.6 CD6: Scarcity & Impatience

> Wanting something BECAUSE you can't have it yet.

**Product Features:**
- **Locked Content Preview:** Show blurred preview. "Complete Chapter 3 to unlock."
- **Daily Content Drops:** Release one new interaction type per day.
- **Appointment Dynamics:** "Your review session is ready at 8 PM. Miss it and these concepts won't be reinforced."
- **Torture Break:** After 15 min: "Your brain needs rest. Come back in 2 hours for optimal retention."
- **Limited Hints:** "3 hints remaining for this chapter."

### 5.7 CD7: Unpredictability & Curiosity

> Not knowing what happens next. Variable reward schedule = most addictive mechanic in existence.

> 🔑 **THIS IS YOUR SECRET WEAPON.**

**Product Features:**
- **Random Interaction Types:** NEVER show the same type twice in a row. Alternate between 15 types.
- **Mystery Rewards:** After sections, show a mystery box (bonus content, fun fact, badge, or shortcut).
- **Easter Eggs:** Hidden surprises. "+1 Knowledge Card!"
- **Glowing Door:** Sometimes after correct answers: "Bonus Round Available!"
- **Variable Feedback:** Never say "Correct!" twice. Mix: "Nailed it!" / "On fire!" / "Even the professor would be impressed" / "3 in a row — streak mode!"

### 5.8 CD8: Loss & Avoidance

> Fear of losing what you have. Use CAREFULLY — too much = resentment. Just enough = daily return.

**Product Features:**
- **Streak System:** "7 days in a row! Don't break the streak."
- **Knowledge Decay:** Mastered concepts slowly fade. Visual: green → yellow → red. "3 concepts decaying. Review now?"
- **Sunk Cost Transparency:** "You've invested 12 hours. 3 more hours to complete mastery."
- **FOMO Notifications:** "Your classmates are 2 chapters ahead."
- **Gentle, Not Punitive:** NEVER delete progress. Only dim it. User can always recover.

---

## 6. Interaction Types — Complete Specification

Each type has a precise JSON schema. AI generates this JSON, frontend renders it.

### The Golden Ratio

> Each session: **30% Consume + 40% Apply + 30% Create.** Never have more than 2 of the same category in a row. The AI content generator enforces this automatically.

---

### 6.1 CONSUME Category (Recognize & Absorb)

Low cognitive load. Introduce new information. Build curiosity.

#### Type 1: Key Concept Card

```json
{
  "type": "key_concept",
  "category": "consume",
  "data": {
    "term": "WEP (Wired Equivalent Privacy)",
    "definition": "The earliest Wi-Fi encryption standard, using a 24-bit IV and RC4 stream cipher.",
    "analogy": "Think of WEP as a door lock from the 1990s — it looks secure but any thief with YouTube can pick it in minutes.",
    "visual_hint": "lock_broken"
  },
  "core_drives": ["CD7_curiosity"]
}
```

#### Type 2: Fun Fact Reveal

```json
{
  "type": "fun_fact",
  "category": "consume",
  "data": {
    "teaser": "How long does it take to crack WEP encryption?",
    "reveal": "With aircrack-ng and enough captured packets, WEP can be cracked in under 3 minutes. That's faster than making instant noodles.",
    "source_concept_id": "concept_wep_vulnerability"
  },
  "core_drives": ["CD7_curiosity", "CD2_accomplishment"]
}
```

#### Type 3: Quick Poll

```json
{
  "type": "quick_poll",
  "category": "consume",
  "data": {
    "question": "Which Wi-Fi security do you think is most commonly used today?",
    "options": ["WEP", "WPA", "WPA2", "WPA3"],
    "show_results_after_vote": true,
    "simulated_distribution": [2, 8, 65, 25]
  },
  "core_drives": ["CD5_social", "CD7_curiosity"]
}
```

#### Type 4: Slider Guess

```json
{
  "type": "slider_guess",
  "category": "consume",
  "data": {
    "question": "What percentage of public Wi-Fi hotspots still use WEP or no encryption?",
    "min": 0, "max": 100, "unit": "%",
    "correct_answer": 24,
    "tolerance": 10,
    "explanation": "About 24% of public hotspots still have weak or no encryption — roughly 1 in 4."
  },
  "core_drives": ["CD7_curiosity", "CD2_accomplishment"]
}
```

#### Type 5: Micro Story 🆕

A short narrative scenario that frames the upcoming concept. Not a quiz — pure storytelling.

```json
{
  "type": "micro_story",
  "category": "consume",
  "data": {
    "narrative": "It's 2005. A security researcher sits in a coffee shop in San Francisco. His laptop is running aircrack-ng. In exactly 47 seconds, he captures the coffee shop's WEP key. Every customer's email, every password, every credit card number is now his to read. This is the moment the industry realized WEP had to die.",
    "transition": "Let's understand exactly why WEP was so vulnerable..."
  },
  "core_drives": ["CD1_meaning", "CD7_curiosity"]
}
```

---

### 6.2 APPLY Category (Recall & Use)

Medium cognitive load. Test understanding. Require recall, not just recognition.

#### Type 6: Fill-in-the-Blank (Drag)

```json
{
  "type": "fill_blank",
  "category": "apply",
  "data": {
    "sentence": "WEP uses a _____ stream cipher with a 24-bit initialization vector.",
    "blank_position": 3,
    "correct": "RC4",
    "distractors": ["AES", "DES", "RSA"],
    "hint": "It's a stream cipher named after a person's initials (alleged).",
    "feedback_correct": ["Nailed it! RC4 is ARC4 — Alleged RC4.", "Exactly — and that's part of why WEP is broken."],
    "feedback_wrong": ["Not quite — AES is used in WPA2, not WEP.", "Think older, weaker..."]
  },
  "core_drives": ["CD2_accomplishment"]
}
```

#### Type 7: Matching Pairs

```json
{
  "type": "matching",
  "category": "apply",
  "data": {
    "instruction": "Match each security standard to its encryption method:",
    "left": ["WEP", "WPA", "WPA2", "WPA3"],
    "right": ["CCMP/AES", "GCMP/AES", "WEP/RC4", "TKIP/RC4"],
    "correct_pairs": [[0,2], [1,3], [2,0], [3,1]],
    "time_limit_sec": 30
  },
  "core_drives": ["CD2_accomplishment", "CD3_creativity"]
}
```

#### Type 8: Sort / Rank / Timeline

```json
{
  "type": "sort_rank",
  "category": "apply",
  "data": {
    "instruction": "Arrange the 4-Way Handshake messages in correct order:",
    "items": [
      "STA sends SNonce + MIC",
      "AP sends ANonce",
      "STA confirms key installed",
      "AP sends GTK + Install flag"
    ],
    "correct_order": [1, 0, 3, 2],
    "explanation": "AP sends ANonce → STA calculates PTK, sends SNonce → AP sends GTK → STA confirms."
  },
  "core_drives": ["CD3_creativity", "CD2_accomplishment"]
}
```

#### Type 9: Categorize (Bucket Sort)

```json
{
  "type": "categorize",
  "category": "apply",
  "data": {
    "instruction": "Sort these EAP types into Weak vs Strong:",
    "buckets": ["Weak EAP", "Strong EAP"],
    "items": [
      { "text": "EAP-MD5", "correct_bucket": 0 },
      { "text": "EAP-LEAP", "correct_bucket": 0 },
      { "text": "EAP-PEAP", "correct_bucket": 1 },
      { "text": "EAP-TLS", "correct_bucket": 1 },
      { "text": "EAP-FAST", "correct_bucket": 1 }
    ]
  },
  "core_drives": ["CD3_creativity", "CD2_accomplishment"]
}
```

#### Type 10: Speed Round (True/False)

```json
{
  "type": "speed_round",
  "category": "apply",
  "data": {
    "time_per_question_sec": 8,
    "questions": [
      { "statement": "WEP uses dynamic key generation.", "answer": false, "explanation": "WEP uses static keys." },
      { "statement": "CCMP is based on AES.", "answer": true, "explanation": "CCMP uses AES for encryption and integrity." },
      { "statement": "802.1X requires a RADIUS server.", "answer": true, "explanation": "The AS is typically RADIUS." },
      { "statement": "WPA3 is backward compatible with WEP.", "answer": false, "explanation": "WPA3 uses SAE+GCMP, incompatible." },
      { "statement": "The 4-Way Handshake generates PTK from PMK.", "answer": true, "explanation": "PTK = PRF(PMK, ANonce, SNonce, AP_MAC, STA_MAC)" }
    ],
    "streak_bonus": true
  },
  "core_drives": ["CD2_accomplishment", "CD6_scarcity", "CD7_curiosity"]
}
```

#### Type 11: Kahoot-Style Quiz (4 Choice)

```json
{
  "type": "quiz_4choice",
  "category": "apply",
  "data": {
    "question": "What is an economic system?",
    "options": [
      { "text": "A way to count money", "color": "red" },
      { "text": "The method a society uses to produce and distribute goods and services", "color": "blue" },
      { "text": "A type of government", "color": "yellow" },
      { "text": "A banking regulation", "color": "green" }
    ],
    "correct_index": 1,
    "time_limit_sec": 15,
    "difficulty": 2
  },
  "core_drives": ["CD2_accomplishment"]
}
```

---

### 6.3 CREATE Category (Generate & Construct) 🔑

> ⚠️ **High cognitive load. User BUILDS something. This is what makes your product addictive and different from every other quiz app.** These activate CD3 (Creativity) and CD4 (Ownership) — the Evergreen Mechanics.

#### Type 12: Concept Map Builder 🆕

User drags concept nodes onto a canvas and draws connections. AI evaluates the map.

```json
{
  "type": "concept_map",
  "category": "create",
  "data": {
    "instruction": "Build a concept map showing how WPA2 security works.",
    "available_nodes": [
      "PMK", "PTK", "4-Way Handshake", "ANonce", "SNonce",
      "CCMP", "AES", "AP", "STA", "RADIUS"
    ],
    "expected_connections": [
      ["PMK", "4-Way Handshake", "input to"],
      ["4-Way Handshake", "PTK", "generates"],
      ["ANonce", "4-Way Handshake", "used in"],
      ["SNonce", "4-Way Handshake", "used in"],
      ["PTK", "CCMP", "used by"],
      ["CCMP", "AES", "uses algorithm"]
    ],
    "scoring": {
      "correct_connection": 10,
      "bonus_extra_valid": 5,
      "partial_credit": true
    },
    "ai_evaluation_prompt": "Evaluate this concept map for WPA2 key hierarchy. Check if connections are correct. Award bonus for valid connections not in expected list."
  },
  "core_drives": ["CD3_creativity", "CD4_ownership", "CD2_accomplishment"]
}
```

#### Type 13: Explain-Back 🆕

User explains a concept in their own words. AI evaluates understanding depth.

```json
{
  "type": "explain_back",
  "category": "create",
  "data": {
    "prompt": "Explain in your own words: Why is WEP encryption considered insecure?",
    "min_words": 20,
    "expected_key_points": [
      "24-bit IV is too short / IV collision",
      "Static key shared by all devices",
      "RC4 PRNG weakness",
      "IV sent in plaintext"
    ],
    "scoring": {
      "per_key_point": 25,
      "clarity_bonus": 10,
      "analogy_bonus": 15
    },
    "ai_evaluation_prompt": "Evaluate this explanation of WEP insecurity. Check for key points. Score 0-100. Be encouraging."
  },
  "core_drives": ["CD3_creativity", "CD2_accomplishment"]
}
```

#### Type 14: Scenario Builder 🆕

User configures a system and sees the consequences.

```json
{
  "type": "scenario_builder",
  "category": "create",
  "data": {
    "scenario": "You're setting up Wi-Fi for a small office with 20 employees. Configure the network:",
    "choices": [
      {
        "field": "Security Protocol",
        "options": ["Open", "WEP", "WPA-Personal", "WPA2-Personal", "WPA2-Enterprise", "WPA3"],
        "recommended": "WPA2-Enterprise"
      },
      {
        "field": "Authentication",
        "options": ["None", "MAC Filtering", "PSK", "802.1X/EAP-PEAP", "802.1X/EAP-TLS"],
        "recommended": "802.1X/EAP-PEAP"
      },
      {
        "field": "Encryption",
        "options": ["None", "WEP/RC4", "TKIP", "CCMP/AES", "GCMP/AES"],
        "recommended": "CCMP/AES"
      },
      {
        "field": "Key Management",
        "options": ["Static Key", "PSK + 4-Way Handshake", "802.1X + RADIUS + 4-Way Handshake"],
        "recommended": "802.1X + RADIUS + 4-Way Handshake"
      }
    ],
    "evaluation": {
      "all_recommended": "Perfect! Enterprise-grade security with individual authentication.",
      "partial": "Good start, but {wrong_field} could be stronger. Here's why: {explanation}",
      "poor": "This configuration has serious vulnerabilities: {list}. An attacker could {attack_scenario}."
    }
  },
  "core_drives": ["CD3_creativity", "CD4_ownership", "CD2_accomplishment"]
}
```

#### Type 15: Teach an AI Student 🆕

The most advanced interaction. User teaches a simulated AI student. Feynman technique in digital form.

```json
{
  "type": "teach_ai",
  "category": "create",
  "data": {
    "ai_student_prompt": "You are a curious beginner student learning about Wi-Fi security. The user will teach you about the 4-Way Handshake. Ask simple follow-up questions. If unclear or wrong, express confusion (don't correct them directly). After 3-4 exchanges, evaluate their understanding.",
    "topic": "WPA2 4-Way Handshake",
    "max_exchanges": 5,
    "evaluation_criteria": [
      "Can explain the purpose of the handshake",
      "Knows the role of PMK, ANonce, SNonce",
      "Understands PTK generation",
      "Can explain why it's needed vs static keys"
    ],
    "scoring": { "per_criteria_met": 25, "teaching_quality_bonus": 10 }
  },
  "core_drives": ["CD3_creativity", "CD5_social", "CD1_meaning"]
}
```

---

## 7. Session Generation Algorithm

```python
def generate_session(user, content_graph):
    phase = detect_phase(user, content_graph)
    config = PHASE_CONFIGS[phase]                    # ratios from Section 4 table
    duration = user.kys_data.session_length_pref     # 5, 10, or 15 min

    # Step 1: Select target concepts
    concepts = select_concepts(user, content_graph, duration)
      # Priority: decaying concepts > new unlocked > review mastered
      # Include 1-2 prerequisite concepts for any recent errors

    # Step 2: Initialize
    interactions = []
    type_history = []
    category_budget = {
        "consume": config.consume_ratio * duration,
        "apply":   config.apply_ratio * duration,
        "create":  config.create_ratio * duration,
    }

    # Step 3: Build sequence with diversity enforcement
    for concept in concepts:
        category = select_category(category_budget)      # pick most under-budget
        itype = select_type(category, type_history)       # random, never repeat last 2
        interaction = AI.generate(concept, itype, user.kys_data, difficulty)
        interactions.append(interaction)
        type_history.append(itype)
        category_budget[category] -= estimated_minutes(itype)

    # Step 4: Insert gamification beats
    insert_hook(interactions, 0)               # curiosity trigger at start
    insert_reward_beat(interactions, len//2)    # mid-session mystery reward
    insert_cliffhanger(interactions, -1)       # teaser at end

    # Step 5: Calibrate difficulty
    recent_accuracy = user.recent_sessions(3).avg_accuracy
    if recent_accuracy > 0.80: difficulty += 1
    if recent_accuracy < 0.50: difficulty -= 1
    # Target: 65-75% accuracy = Flow state

    return Session(interactions, metadata)
```

### Diversity Enforcement Rules

| Rule | Implementation | Why |
|------|---------------|-----|
| Never repeat type | Track last 3 types, exclude from random selection | CD7: Unpredictability. Repetition kills curiosity. |
| Never repeat category 3x | No 3 consecutive same-category interactions | Cognitive load balance |
| Always start with Consume | First interaction = Key Concept or Micro Story | Warm up. SDT: build competence gradually |
| Always end with Create + Reward | Last real interaction = Create type, then reward | Leave on high note. CD4: they made something |
| Max 2 quizzes per session | quiz_4choice limited to 2 | Prevent "homework" feeling |
| Min 1 Create per session | Even in Onboarding, include 1 simple Create | CD3 from day one. Your differentiator. |

---

## 8. AI Prompt Templates

### 8.1 Content Extraction (Master Prompt)

```
SYSTEM: You are an educational content analyst. Given a PDF/document, extract a structured knowledge graph.

For each topic found:
1. Extract 3-8 KEY CONCEPTS with precise definitions
2. For each concept, identify:
   - Prerequisites (what must be understood first)
   - Related concepts (connections)
   - Common student misconceptions
   - One real-world analogy
   - One surprising fun fact
3. Identify correct LEARNING ORDER
4. Rate importance: core / supporting / bonus

Output as JSON matching the ContentGraph schema.
Do NOT simplify technical terms — preserve accuracy.
DO make explanations engaging and relatable.
```

### 8.2 Interaction Generation Prompt

```
SYSTEM: You are a gamified learning content creator. Given a concept and interaction type, generate interaction data.

RULES:
1. DIFFICULTY must match requested level (1-5)
2. DISTRACTORS must be plausible — based on common misconceptions, NOT random wrong answers
3. FEEDBACK must have 3-5 VARIANTS for correct and 2-3 for wrong — never same text twice
4. ANALOGIES must match user's metaphor_domain: {user.kys_data.metaphor_domain}
5. For fill-blank: blank should test the MOST IMPORTANT word
6. For matching: include at least one distractor pair testing common confusion
7. For explain-back: expected key points must be specific and checkable
8. ALL text must feel like a conversation, not a textbook
9. Include "narrative_wrapper" field with 1-sentence story context

Output as JSON matching interaction type schema.
```

### 8.3 Variable Feedback Rules

| Scenario | Feedback Pool (examples) |
|----------|-------------------------|
| Correct (easy) | "Got it!" / "That's right." / "Easy one, huh?" / "Warming up!" |
| Correct (hard) | "Impressive!" / "Tough one — well done." / "Most people miss this." / "Expert-level!" |
| Correct (streak 3+) | "On fire! 3 in a row!" / "Unstoppable!" / "Streak mode!" / "The professor would be proud." |
| Wrong (first try) | "Not quite — right direction though." / "Common mistake. Here's why..." |
| Wrong (after hint) | "Still tricky? Let's break it down..." / "This trips up a lot of people." |
| Timeout | "Time's up! Speed comes with practice." / "No worries — needs more review." |

### 8.4 Five AI Generation Rules

| Rule | Description |
|------|-------------|
| **RULE 1: NEVER REPEAT** | Track used interaction types per session. Never use same type consecutively. Maintain shuffle queue. |
| **RULE 2: VARIABLE FEEDBACK** | Generate 5 different feedback messages per correct answer. Frontend randomly selects. |
| **RULE 3: NARRATIVE WRAPPING** | Every piece of content wrapped in micro-narrative. Not "WEP uses 24-bit IV" but "Here's why your coffee shop WiFi got hacked in 2005..." |
| **RULE 4: DIFFICULTY CALIBRATION** | Track correct/incorrect ratio. >80% → increase difficulty. <50% → insert hint or easier review. Target: 65-75%. |
| **RULE 5: SMART DISTRACTORS** | Wrong options = common student misconceptions > random wrong answers. |

---

## 9. Gamification State Machine

### 9.1 XP & Mastery Table

| Event | XP | Mastery Impact | Notes |
|-------|----|---------------|-------|
| Consume interaction viewed | +5 | +2 | Passive, low reward |
| Apply interaction correct | +15 | +8 | Active recall = higher reward |
| Apply correct (hard) | +25 | +12 | Challenge bonus |
| Create interaction completed | +30 | +15 | Highest reward tier |
| Create rated 'excellent' | +50 | +20 | Quality bonus |
| Streak day maintained | +10 | — | Return incentive |
| Boss fight passed | +100 | → 100 | Major milestone |
| Error concept redeemed | +40 | +25 | Redemption bonus |

### 9.2 Knowledge Decay Formula

```python
def calculate_decay(concept, now):
    hours_since = (now - concept.last_reviewed).total_seconds() / 3600
    review_count = concept.review_count
    stability = 1 + (review_count * 0.5)    # more reviews = slower decay
    decay_rate = 0.05 / stability

    new_mastery = concept.mastery * math.exp(-decay_rate * hours_since)

    if new_mastery >= 80:  status = "green"    # mastered
    elif new_mastery >= 50: status = "yellow"  # fading
    else:                  status = "red"      # urgent

    return new_mastery, status
```

### 9.3 Streak System

```python
def update_streak(user, session_date):
    days_diff = (session_date - user.streak_last_date).days

    if days_diff == 0:    return                          # same day
    if days_diff == 1:                                    # consecutive
        user.streak_days += 1
        award_streak_bonus(user)
        if user.streak_days % 7 == 0:                    # weekly milestone
            award_mystery_reward(user)
    elif days_diff == 2:                                  # missed 1 day
        if user.has_streak_freeze():
            use_streak_freeze(user)                      # CD4: protect what you own
        else:
            user.streak_days = 1
            notify(user, f"Streak ended at {old}. Let's build a new record!")
    else:                                                # long absence
        user.streak_days = 1
        notify(user, "Welcome back! Your knowledge garden missed you.")
```

### 9.4 Mystery Reward System (Variable Reward Schedule)

| Reward Type | Probability | Description | Core Drive |
|------------|-------------|-------------|-----------|
| Bonus XP (10-50) | 35% | Random XP boost | CD2 |
| Knowledge Card (Common) | 25% | Collectible concept card | CD4 + CD7 |
| Knowledge Card (Rare) | 8% | Special card with extra detail | CD4 + CD6 |
| Streak Freeze | 10% | Protects streak for 1 missed day | CD8 + CD4 |
| Bonus Fun Fact | 12% | Hidden fact / Easter egg | CD7 |
| Skip Token | 5% | Can skip 1 review interaction | CD6 |
| Legendary Card | 2% | Ultra-rare full topic deep dive | CD4 + CD6 + CD7 |
| Nothing special | 3% | "Better luck next time!" | CD6 |

---

## 10. The Addiction Core Loop

### 10.1 Session Loop (5-15 minutes)

1. **HOOK:** Curiosity trigger — "3 concepts in WLAN Security that most students get wrong." (CD7)
2. **LEARN:** Consume interactions — Key Concept, Fun Fact, Quick Poll. Max 30 sec each. (CD1, CD7)
3. **CHALLENGE:** Apply interactions — Fill-blank, Match, Categorize. Difficulty adapts. (CD2, CD3)
4. **CREATE:** One creative interaction — Explain-back, Concept Map, or Scenario Build. (CD3, CD4)
5. **REWARD:** Variable reward — Mystery box, mastery update, streak update, new card. (CD2, CD7, CD4)
6. **CLIFFHANGER:** "Next up: the concept that makes WPA2 vulnerable. Come back tomorrow." (CD6, CD7)

### 10.2 Daily Return Loop

| Trigger | Mechanism | Core Drive |
|---------|-----------|-----------|
| Streak protection | "Day 8 streak! Don't lose it." | CD8 |
| Knowledge decay | "2 concepts fading — quick review?" | CD8 + CD4 |
| Daily mystery | "Your daily bonus challenge is ready" | CD7 |
| Social nudge | "Alice just passed you on the leaderboard" | CD5 |
| New content drop | "New interaction type unlocked today!" | CD6 |
| Appointment | "Your optimal review time: 8 PM tonight" | CD6 + CD2 |

### 10.3 Long-Term Progression

| Week | Phase | Dominant Drives | User State |
|------|-------|----------------|-----------|
| 1 | Discovery + Onboarding | CD1 + CD7 + CD2 | "Wow, this is different from flashcards" |
| 2-4 | Scaffolding | CD3 + CD5 + CD4 | "I'm building something. My garden is growing." |
| 5-8 | Deep Scaffolding | CD2 + CD6 + CD3 | "I want to master everything. Locked topics drive me crazy." |
| 9+ | Endgame | CD4 + CD1 + CD5 | "I've invested so much. Now I help others learn too." |

---

## 11. Error Review & Spaced Repetition

### 11.1 Error Processing Pipeline

1. **Immediate Feedback:** Show WHY the answer was wrong in 1-2 sentences. Use `common_errors` data.
2. **Prerequisite Check:** AI checks if error stems from missing prerequisite. If concept B requires A, and user failed B, schedule review of A.
3. **Generate 3 Variations (举一反三):** AI creates 3 new interactions testing SAME principle in different contexts and different interaction types.
4. **Schedule Spaced Review:** Insert into queue at: +1 day, +3 days, +7 days, +14 days.
5. **Redemption Tracking:** When user correctly answers same concept 3x across different sessions → "Redeemed!" + bonus XP.

### 11.2 举一反三 Generation

```
AI PROMPT: The user got this wrong:
  Concept: {concept}
  Question: {original_question}
  User answer: {user_answer}
  Correct: {correct_answer}

Generate 3 variation interactions testing the SAME underlying principle:

Variation 1 (APPLY - different interaction type):
  - Different type than original, same core understanding, different angle
  - Difficulty: same or slightly easier

Variation 2 (APPLY - different context):
  - Same concept in a real-world scenario
  - Must apply knowledge, not just recall

Variation 3 (CREATE - deeper understanding):
  - Ask user to explain WHY or build something using this concept
  - Tests true understanding, not memorization
```

**Example:**

| Original Error | Variation 1 | Variation 2 | Variation 3 |
|---------------|-------------|-------------|-------------|
| "WEP uses AES" (wrong) | What cipher does WEP actually use? (fill_blank) | Which encryption standard introduced AES? (matching) | Compare RC4 vs AES: explain the difference (explain_back) |

### 11.3 Spaced Repetition Schedule

```python
def schedule_review(concept, consecutive_correct):
    intervals = [1, 3, 7, 14, 30]   # days

    if consecutive_correct >= len(intervals):
        concept.status = "mastered"
        award_redemption(user, concept)   # ceremony + bonus XP
        return

    next_review = now + timedelta(days=intervals[consecutive_correct])

    notify(user, {
        "message": f"Review scheduled: {concept.title}",
        "subtext": f"{consecutive_correct}/5 reviews complete. {5-consecutive_correct} more to master!",
        "visual": progress_bar(consecutive_correct, 5)
    })
```

---

## 12. Personalized Recommendation Engine

```python
def recommend_next_session(user, content_graph):
    candidates = []

    # Priority 1: Urgent decaying concepts (CD8)
    decaying = [c for c in content_graph.concepts if c.decay_status == "red"]
    if decaying:
        candidates.append({"concepts": decaying[:3], "reason": "rescue", "priority": 1})

    # Priority 2: Spaced repetition queue
    due = [i for i in user.spaced_queue if i.next_review <= now]
    if due:
        candidates.append({"concepts": due[:2], "reason": "review", "priority": 2})

    # Priority 3: Next unlocked topic (CD2)
    next_topic = content_graph.next_available_topic()
    if next_topic:
        candidates.append({"concepts": next_topic.concepts[:4], "reason": "new", "priority": 3})

    # Priority 4: Social signal (CD5)
    if any(f.currently_studying for f in user.friends):
        candidates.append({"concepts": most_studied_topic.concepts, "reason": "social", "priority": 4})

    # Mix: 60% new/progress + 30% review + 10% surprise
    session = build_mixed_session(candidates)

    # Mystery bonus (CD7) — 20% chance
    if random.random() < 0.2:
        session.add(bonus_content(content_graph))

    return session
```

### Recommendation Signals

| Signal | Strategy | Core Drive |
|--------|---------|-----------|
| User prefers creative interactions | Weight 40%+ Create-type | CD3 |
| High streak | Harder content + new interaction types | CD2 + CD7 |
| Often fails concept X | Recommend prerequisite topics gently | CD2 |
| Absent 2+ days | "Your knowledge garden needs water" | CD8 + CD4 |
| Completed major topic | Recommend tangential bonus topic | CD7 + CD6 |
| Friends studying topic Y | "Alice is learning Y — study together?" | CD5 |
| Endgame phase | Suggest mentoring, content creation | CD1 + CD3 |

---

## 13. Notification & Trigger System

| Trigger | Message | Core Drive | Timing | Max Freq |
|---------|---------|-----------|--------|----------|
| Knowledge decay | "{concept}" is fading. Quick 2-min review? | CD8 + CD4 | When concept → yellow | 1x/day |
| Streak at risk | Your {N}-day streak ends at midnight! | CD8 | 6 PM if no session | 1x/day |
| Friend activity | {Friend} just mastered {topic}. Keep up? | CD5 | On friend milestone | 2x/week |
| New content ready | Your AI generated a new challenge type! | CD7 + CD6 | On unlock | 1x/week |
| Milestone approaching | 2 concepts away from mastering {topic}! | CD2 | At 80%+ mastery | 1x/topic |
| Daily mystery | Your daily bonus is waiting! | CD7 | Fixed time (user-set) | 1x/day |
| Win-back (3+ days) | Your knowledge garden needs you. 5 plants wilting... | CD4 + CD8 | After 3 days inactive | 1x/3days |
| Weekly summary | This week: {N} mastered, {M} cards, {streak} streak! | CD2 + CD4 | Sunday evening | 1x/week |

> ⚠️ **Anti-Spam Rule:** MAX 2 push notifications per day. Priority: streak risk > decay > milestone > social > mystery. Never between 10 PM and 8 AM.

---

## 14. White Hat vs Black Hat Balance

| | White Hat (Empowering) | Black Hat (Urgent) |
|---|---|---|
| **Core Drives** | CD1 Epic Meaning, CD2 Accomplishment, CD3 Creativity | CD6 Scarcity, CD7 Unpredictability, CD8 Loss Avoidance |
| **User Feels** | Powerful, proud, inspired. No urgency to act NOW. | Obsessed, anxious, driven. Must act NOW. |
| **Risk** | User procrastinates ("I'll do it tomorrow") | User burns out ("I feel manipulated") |
| **Your Product** | Mastery system, skill tree, creative interactions, knowledge garden | Streaks, knowledge decay, locked content, mystery boxes |
| **Ideal Ratio** | ~60% of experience | ~40% of experience |

> **The Transition Rule:** Start White Hat (Onboarding: inspiration, accomplishment) → Gradually introduce Black Hat (Scaffolding: streaks, scarcity) → Return to White Hat in Endgame (mentoring, ownership). If engagement drops, increase White Hat immediately.

---

## 15. Metrics & Analytics

| Metric | Formula | Target | If Below Target |
|--------|---------|--------|----------------|
| D1 Retention | Active Day 2 / Day 1 users | >70% | Onboarding too boring. More CD7 + CD2. |
| D7 Retention | Active Day 8 / Day 1 users | >40% | Core loop not sticky. Check diversity + streaks. |
| D30 Retention | Active Day 31 / Day 1 users | >20% | Long-term weak. Need more CD3 + CD4. |
| Session Length | Total time / sessions | 8-15 min | Too short: too easy. Too long: needs cliffhangers. |
| Sessions/Day | Daily sessions / DAU | 1.5-2.5 | Below 1.5: triggers not working. Above 3: unhealthy. |
| Interaction Diversity | Unique types per session | >5 | Algorithm not shuffling. Fix sequencer. |
| Create Ratio | Create interactions / total | >25% | Too quiz-heavy. Force concept maps + explain-backs. |
| Streak 7+ Day % | Users with 7+ streak / active | >30% | Streak not motivating. Add freeze rewards. |
| Error Recovery | Redeemed / total errors | >70% | Spaced repetition broken. Check intervals. |
| Mastery Velocity | Concepts mastered / user / week | 5-15 | Too slow: difficulty high. Too fast: content shallow. |

---

## 16. Implementation Roadmap

### Phase 1: Core Engine (Week 1-4)

> **Goal:** Session Engine + 10 core interaction types. Get the basic loop working.

| Week | Deliverable | Details |
|------|-----------|---------|
| 1 | Content Extraction Pipeline | PDF upload → AI extracts ContentGraph JSON. Test with 3 PDFs. |
| 2 | Interaction Generator + 6 types | key_concept, fun_fact, fill_blank, matching, quiz_4choice, speed_round |
| 3 | Session Sequencer + 4 more types | slider_guess, quick_poll, sort_rank, categorize. Diversity enforcement. |
| 4 | Frontend Renderer + Basic XP | Render all 10 types. XP counter, mastery display, session completion. |

### Phase 2: Addiction Layer (Week 5-8)

> **Goal:** Gamification state machine + retention hooks.

| Week | Deliverable | Details |
|------|-----------|---------|
| 5 | Streak + Knowledge Decay | Streak tracking, decay formula, visual mastery indicators. |
| 6 | Mystery Reward System | Variable rewards, mystery boxes, knowledge card collection. |
| 7 | Notification System | Push for streaks, decay, milestones. Anti-spam rules. |
| 8 | Skill Tree + Locked Content | Visual topic progression with lock/unlock mechanics. |

### Phase 3: Create Interactions (Week 9-12) 🔑

> **⚠️ This is what makes you DIFFERENT. Build the 5 creative interaction types + error system.**

| Week | Deliverable | Details |
|------|-----------|---------|
| 9 | Concept Map Builder | Drag-and-drop canvas. AI evaluates connections. |
| 10 | Explain-Back + Teach AI | Text/voice input. AI evaluates depth. Conversational AI student. |
| 11 | Scenario Builder + Micro Story | Config interface with consequence engine. Narrative type. |
| 12 | Error Review System (举一反三) | Variation generation. Spaced repetition queue. Redemption tracking. |

### Phase 4: Social & Polish (Week 13-16)

> **Goal:** Social features + optimization.

| Week | Deliverable | Details |
|------|-----------|---------|
| 13 | Knowledge Garden | Persistent visual space showing progress as growing garden/city. |
| 14 | Social Features | Friends, study rooms, challenges, leaderboards. |
| 15 | Recommendation Engine | Full personalized recommendation with social signals. |
| 16 | Analytics + Optimization | Metrics dashboard. A/B testing. Phase detection tuning. |

---

## Final Note

> **The goal is not to add game elements to education. The goal is to understand human motivation deeply enough that education becomes indistinguishable from the best games.**
>
> Every feature decision must start with: **"Which Core Drive does this serve?"**
>
> - CD1: Why does this matter?
> - CD2: How am I growing?
> - CD3: What can I create?
> - CD4: What do I own?
> - CD5: Who else is here?
> - CD6: What can't I access yet?
> - CD7: What surprise is next?
> - CD8: What will I lose if I stop?
>
> **If the answer is "none" — redesign it or remove it.**
