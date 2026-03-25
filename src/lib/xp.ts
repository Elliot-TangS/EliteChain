// XP constants
export const XP = {
  PAGE_COMPLETE: 10,
  QUIZ_COMPLETE: 25,
  QUIZ_PERFECT_BONUS: 50,
  INTERACTION_COMPLETE: 5,
  REVIEW_COMPLETE: 15,
} as const;

// Spaced repetition intervals (in days)
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

/** Get next review date based on current review count */
export function getNextReviewDate(reviewCount: number): Date {
  const days = REVIEW_INTERVALS[Math.min(reviewCount, REVIEW_INTERVALS.length - 1)];
  const next = new Date();
  next.setDate(next.getDate() + days);
  return next;
}

// Badge definitions
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (stats: BadgeCheckStats) => boolean;
}

export interface BadgeCheckStats {
  totalXp: number;
  pagesCompleted: number;
  quizzesCompleted: number;
  perfectQuizzes: number;
  currentStreak: number;
  reviewsCompleted: number;
  interactionsCompleted: number;
}

export const BADGES: Badge[] = [
  { id: "first_page", name: "First Step", description: "Complete your first page", icon: "👣", condition: (s) => s.pagesCompleted >= 1 },
  { id: "ten_pages", name: "Page Turner", description: "Complete 10 pages", icon: "📖", condition: (s) => s.pagesCompleted >= 10 },
  { id: "fifty_pages", name: "Bookworm", description: "Complete 50 pages", icon: "🐛", condition: (s) => s.pagesCompleted >= 50 },
  { id: "first_quiz", name: "Quiz Taker", description: "Complete your first quiz", icon: "✏️", condition: (s) => s.quizzesCompleted >= 1 },
  { id: "perfect_quiz", name: "Perfectionist", description: "Score 100% on a quiz", icon: "💯", condition: (s) => s.perfectQuizzes >= 1 },
  { id: "five_perfect", name: "Flawless", description: "Score 100% on 5 quizzes", icon: "🌟", condition: (s) => s.perfectQuizzes >= 5 },
  { id: "streak_3", name: "On a Roll", description: "3-day learning streak", icon: "🔥", condition: (s) => s.currentStreak >= 3 },
  { id: "streak_7", name: "Week Warrior", description: "7-day learning streak", icon: "⚡", condition: (s) => s.currentStreak >= 7 },
  { id: "streak_30", name: "Unstoppable", description: "30-day learning streak", icon: "🏆", condition: (s) => s.currentStreak >= 30 },
  { id: "xp_100", name: "Rising Star", description: "Earn 100 XP", icon: "⭐", condition: (s) => s.totalXp >= 100 },
  { id: "xp_500", name: "Scholar", description: "Earn 500 XP", icon: "🎓", condition: (s) => s.totalXp >= 500 },
  { id: "xp_1000", name: "Master", description: "Earn 1000 XP", icon: "👑", condition: (s) => s.totalXp >= 1000 },
  { id: "reviewer", name: "Reviewer", description: "Complete 10 reviews", icon: "🔄", condition: (s) => s.reviewsCompleted >= 10 },
  { id: "interactive", name: "Player", description: "Complete 20 interactions", icon: "🎮", condition: (s) => s.interactionsCompleted >= 20 },
];

/** Check which new badges a user has earned */
export function checkNewBadges(stats: BadgeCheckStats, existingBadgeIds: string[]): Badge[] {
  return BADGES.filter((b) => !existingBadgeIds.includes(b.id) && b.condition(stats));
}

/** XP level thresholds */
export function getLevel(xp: number): { level: number; title: string; nextLevelXp: number } {
  const levels = [
    { xp: 0, title: "Beginner" },
    { xp: 50, title: "Learner" },
    { xp: 150, title: "Explorer" },
    { xp: 400, title: "Scholar" },
    { xp: 800, title: "Expert" },
    { xp: 1500, title: "Master" },
    { xp: 3000, title: "Grandmaster" },
  ];
  let level = 0;
  for (let i = levels.length - 1; i >= 0; i--) {
    if (xp >= levels[i].xp) { level = i; break; }
  }
  const nextXp = level < levels.length - 1 ? levels[level + 1].xp : levels[level].xp;
  return { level, title: levels[level].title, nextLevelXp: nextXp };
}
