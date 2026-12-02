import { useState } from 'react'
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  XCircle,
  Clock,
  Infinity as InfinityIcon,
  Info,
  X,
} from 'lucide-react'
import { AptiQuizLogo } from './AptiQuizLogo'
import type { AppScreen, QuizMode } from '../types/quiz'

export interface QuizNavMeta {
  currentQuestion: number
  totalQuestions: number
  score: number
  mode: QuizMode
  secondsLeft: number
  isAnswered: boolean
  fileName: string | null
}

interface HeaderProps {
  screen: AppScreen
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onGoHome: () => void
  onEndPractice?: () => void
  quizMeta?: QuizNavMeta
}

export function Header({
  screen,
  isFullscreen,
  onToggleFullscreen,
  onGoHome,
  onEndPractice,
  quizMeta,
}: HeaderProps) {
  const [showInstructions, setShowInstructions] = useState(false)

  if (screen === 'quiz' && quizMeta) {
    const isUrgent = quizMeta.mode === 'timed' && quizMeta.secondsLeft <= 5 && !quizMeta.isAnswered
    const progressPct = Math.round((quizMeta.currentQuestion / quizMeta.totalQuestions) * 100)

    return (
      <>
        <header className="sticky top-0 z-40 border-b-4 border-[#1D6FE8] bg-white shadow-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            {/* Left: Brand + Practice Instructions */}
            <div className="flex items-center gap-3 sm:gap-5">
              <AptiQuizLogo compact />
              <button
                type="button"
                onClick={() => setShowInstructions(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1D6FE8] transition-colors hover:text-[#142540]"
              >
                <Info className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Practice Instructions</span>
                <span className="sm:hidden">Info</span>
              </button>
            </div>

            {/* Center: Score + Question Progress */}
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="flex items-baseline gap-1.5 text-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Score:
                </span>
                <span className="text-xl font-extrabold tabular-nums text-[#142540] sm:text-2xl">
                  {quizMeta.score}
                </span>
              </div>

              <span className="hidden h-5 w-px bg-slate-200 sm:inline-block" />

              <span className="hidden rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D6FE8] sm:inline-block">
                Q {quizMeta.currentQuestion} / {quizMeta.totalQuestions}
              </span>
            </div>

            {/* Right: Timer + Fullscreen + End Practice */}
            <div className="flex items-center gap-2 sm:gap-3">
              {quizMeta.mode === 'timed' ? (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums transition-colors sm:text-sm ${
                    quizMeta.isAnswered
                      ? 'bg-slate-100 text-slate-600'
                      : isUrgent
                        ? 'animate-pulse bg-red-100 text-red-700 ring-1 ring-red-300'
                        : 'bg-[#142540] text-white'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {quizMeta.isAnswered ? `${quizMeta.secondsLeft}s` : `${quizMeta.secondsLeft}s`}
                  </span>
                </div>
              ) : (
                <div className="hidden items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 md:inline-flex">
                  <InfinityIcon className="h-3.5 w-3.5" />
                  <span>Untimed</span>
                </div>
              )}

              <button
                type="button"
                onClick={onToggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-300 hover:text-[#1D6FE8]"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onEndPractice ?? onGoHome}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1D6FE8] transition-colors hover:text-red-600"
              >
                <XCircle className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">End Practice</span>
                <span className="sm:hidden">End</span>
              </button>
            </div>
          </div>

          {/* Subtle Question Progress Strip */}
          <div className="h-0.5 w-full bg-blue-100">
            <div
              className="h-full bg-[#0EA57A] transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>

        {/* Practice Instructions Modal */}
        {showInstructions && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
            onClick={() => setShowInstructions(false)}
          >
            <div
              className="animate-fade-slide-up w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-[#142540]">Practice Instructions</h3>
                <button
                  type="button"
                  onClick={() => setShowInstructions(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <strong className="text-[#142540]">1. Select & Submit:</strong> Choose an option
                  and click <strong>SUBMIT</strong> to lock your answer and update your score.
                </li>
                <li>
                  <strong className="text-[#142540]">2. Show Answer:</strong> Click{' '}
                  <strong>SHOW ANSWER</strong> anytime to reveal the correct option and simple
                  explanation without scoring a point.
                </li>
                <li>
                  <strong className="text-[#142540]">3. Skip & Re-attempt:</strong> Click{' '}
                  <strong>SKIP</strong> to move past a question—you can attempt skipped questions
                  again after finishing all questions.
                </li>
                <li>
                  <strong className="text-[#142540]">4. Previous & End Practice:</strong> Use{' '}
                  <strong>PREVIOUS</strong> to review earlier questions, or{' '}
                  <strong>END PRACTICE</strong> to view your final scoreboard anytime.
                </li>
              </ul>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowInstructions(false)}
                  className="rounded-lg bg-[#1D6FE8] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-blue-700"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-3.5 text-left focus:outline-none"
        >
          <AptiQuizLogo />
          <div className="hidden h-7 w-px bg-slate-200 sm:block" />
          <p className="hidden text-xs font-medium text-slate-500 sm:block sm:text-sm">
            Upload your sheets. Master aptitude at rapid-fire speed.
          </p>
        </button>

        <div className="flex items-center gap-2.5">
          {screen === 'home' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ready to Practice
            </span>
          )}

          {screen === 'summary' && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#1D6FE8] sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Sheet</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
