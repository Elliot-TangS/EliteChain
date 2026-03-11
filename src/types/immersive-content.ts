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
