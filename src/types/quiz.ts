export type OptionKey = 'A' | 'B' | 'C' | 'D'

export interface QuizQuestion {
  id: number
  question: string
  options: Record<OptionKey, string>
  correctOption: OptionKey
  explanation?: string
}

export type QuizMode = 'timed' | 'untimed'

export interface QuizConfig {
  mode: QuizMode
  timePerQuestion: number // in seconds, used when mode === 'timed'
}

export type AnswerStatus = 'correct' | 'wrong' | 'skipped' | 'timed_out'

export interface QuestionResult {
  questionId: number
  status: AnswerStatus
  selectedOption?: OptionKey
}

export type AppScreen = 'home' | 'quiz' | 'summary'
