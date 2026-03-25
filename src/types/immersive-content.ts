// ============================================================
// Immersive Content — Full Type Definitions
// ============================================================

export interface ImmersiveContent {
  title: string
  sections: Section[]
}

export interface Section {
  id: string
  title: string
  learning_objectives: string[]
  blocks: ContentBlock[]
  mini_games: MiniGame[]
  end_quiz: QuizSet
}

// Content Blocks — front end renders a different component per type
export type ContentBlock =
  | ParagraphBlock
  | KeyConceptBlock
  | AnalogyBlock
  | ImagePlaceholderBlock
  | PdfImageBlock
  | CalloutBlock
  | InteractiveBlock

export interface ParagraphBlock {
  type: 'paragraph'
  text: string
}

export interface KeyConceptBlock {
  type: 'key_concept'
  term: string
  definition: string
}

export interface AnalogyBlock {
  type: 'analogy'
  text: string
  interest_tag: string
}

export interface ImagePlaceholderBlock {
  type: 'image_placeholder'
  description: string
}

export interface PdfImageBlock {
  type: 'pdf_image'
  page: number
  caption: string
}

export interface CalloutBlock {
  type: 'callout'
  style: 'tip' | 'warning' | 'fun_fact'
  text: string
}

export interface InteractiveBlock {
  type: 'interactive'
  game: MiniGame
}

// ============================================================
// Mini-Game Types
// ============================================================

export type MiniGame =
  | TapToReveal
  | DragToSort
  | FillInBlank
  | SpotTheError
  | SliderGuess
  | MatchPairs
  | QuickPoll
  | TypeRacer
  | SwipeToLearn
  | BubblePop
  | MemoryMatch
  | FlashcardSprint
  | CauseEffectChain
  | ScenarioSimulator
  | DailyChallenge
  | BossBattle
  | DebateMode
  | VennDiagram
  | BuildTheConcept
  | TimelineBuilder
  | ChallengeAFriend
  | HotTake
  | BreathingBreak
  | MicroStory
  | Categorize
  | SpeedRound
  | ConceptMap
  | ExplainBack
  | TeachAI
  | PixelRunner
  | WordMeteor
  | KnowledgeMaze

export interface TapToReveal {
  type: 'tap_to_reveal'
  prompt: string
  cards: { front: string; back: string; emoji: string }[]
}

export interface DragToSort {
  type: 'drag_to_sort'
  prompt: string
  items: string[]
  correct_order: number[]
  explanation: string
}

export interface FillInBlank {
  type: 'fill_in_blank'
  sentence: string
  blanks: { position: number; answer: string; distractors: string[] }[]
}

export interface SpotTheError {
  type: 'spot_the_error'
  prompt: string
  statements: { text: string; is_correct: boolean; explanation: string }[]
}

export interface SliderGuess {
  type: 'slider_guess'
  question: string
  unit: string
  min: number
  max: number
  correct: number
  tolerance: number
  fun_fact: string
}

export interface MatchPairs {
  type: 'match_pairs'
  prompt: string
  pairs: { left: string; right: string }[]
}

export interface QuickPoll {
  type: 'quick_poll'
  question: string
  options: string[]
  community_results: { option: string; percentage: number }[]
}

export interface TypeRacer {
  type: 'type_racer'
  prompt: string
  target_text: string
  time_limit: number
}

export interface SwipeToLearn {
  type: 'swipe_to_learn'
  prompt: string
  left_label: string
  right_label: string
  cards: { text: string; correct_side: 'left' | 'right' }[]
}

export interface BubblePop {
  type: 'bubble_pop'
  prompt: string
  bubbles: { text: string; is_correct: boolean }[]
}

export interface FlashcardSprint {
  type: 'flashcard_sprint'
  prompt: string
  cards: { front: string; back: string }[]
}

// P2 Types

export interface MemoryMatch {
  type: 'memory_match'
  prompt: string
  pairs: { content: string; match: string }[]
}

export interface CauseEffectChain {
  type: 'cause_effect_chain'
  prompt: string
  chain: { cause: string; effect: string }[]
  explanation: string
}

export interface ScenarioSimulator {
  type: 'scenario_simulator'
  prompt: string
  scenario: string
  choices: { text: string; outcome: string; is_best: boolean }[]
  debrief: string
}

export interface DailyChallenge {
  type: 'daily_challenge'
  prompt: string
  question: string
  options: string[]
  correct: number
  explanation: string
  difficulty: 'easy' | 'medium' | 'hard'
}

// P3 Types

export interface BossBattle {
  type: 'boss_battle'
  prompt: string
  boss_name: string
  questions: { question: string; options: string[]; correct: number; damage: number }[]
  boss_hp: number
}

export interface DebateMode {
  type: 'debate_mode'
  prompt: string
  topic: string
  side_a: string
  side_b: string
  arguments_a: string[]
  arguments_b: string[]
  verdict: string
}

export interface VennDiagram {
  type: 'venn_diagram'
  prompt: string
  label_a: string
  label_b: string
  items: { text: string; zone: 'a' | 'b' | 'both' }[]
}

export interface BuildTheConcept {
  type: 'build_the_concept'
  prompt: string
  pieces: { text: string; order: number }[]
  result_explanation: string
}

export interface TimelineBuilder {
  type: 'timeline_builder'
  prompt: string
  events: { text: string; correct_position: number }[]
  explanation: string
}

export interface ChallengeAFriend {
  type: 'challenge_a_friend'
  prompt: string
  questions: { question: string; options: string[]; correct: number }[]
}

export interface HotTake {
  type: 'hot_take'
  prompt: string
  statement: string
  agree_argument: string
  disagree_argument: string
  nuance: string
}

export interface BreathingBreak {
  type: 'breathing_break'
  prompt: string
  message: string
  duration_seconds: number
  tip: string
}

// ============================================================
// Spec Interaction Types (6 new)
// ============================================================

export interface MicroStory {
  type: 'micro_story'
  narrative: string
  transition: string
}

export interface Categorize {
  type: 'categorize'
  instruction: string
  buckets: string[]
  items: { text: string; correct_bucket: number }[]
}

export interface SpeedRound {
  type: 'speed_round'
  time_per_question: number
  questions: { statement: string; answer: boolean; explanation: string }[]
}

export interface ConceptMap {
  type: 'concept_map'
  instruction: string
  nodes: string[]
  expected_connections: [number, number][]
}

export interface ExplainBack {
  type: 'explain_back'
  prompt: string
  min_words: number
  expected_key_points: string[]
  scoring?: { per_key_point?: number; clarity_bonus?: number; analogy_bonus?: number }
}

export interface TeachAI {
  type: 'teach_ai'
  topic: string
  max_exchanges: number
  evaluation_criteria: string[]
  scoring?: { per_criteria_met?: number; teaching_quality_bonus?: number }
}

// ============================================================
// Canvas Game Types
// ============================================================

export interface PixelRunner {
  type: 'pixel_runner'
  prompt: string
  items: { text: string; is_correct: boolean }[]
  speed: number
}

export interface WordMeteor {
  type: 'word_meteor'
  prompt: string
  correct_words: string[]
  wrong_words: string[]
  lives: number
}

export interface KnowledgeMaze {
  type: 'knowledge_maze'
  prompt: string
  questions: { question: string; options: string[]; correct: number; hint?: string }[]
  grid_size: number
}

// ============================================================
// Quiz Types
// ============================================================

export interface QuizSet {
  title: string
  questions: QuizQuestion[]
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | OrderingQuestion

export interface MultipleChoiceQuestion {
  type: 'multiple_choice'
  question: string
  options: string[]
  correct: number
  explanation: string
  difficulty: 'easy' | 'medium' | 'hard'
  time_limit: number
  points: number
}

export interface TrueFalseQuestion {
  type: 'true_false'
  question: string
  correct: boolean
  explanation: string
  points: number
}

export interface OrderingQuestion {
  type: 'ordering'
  question: string
  items: string[]
  correct_order: number[]
  explanation: string
  points: number
}
