import {
  RotateCcw,
  Maximize2,
  Minimize2,
  LogOut,
  Clock,
  Infinity as InfinityIcon,
  FileSpreadsheet,
} from 'lucide-react'
import { AptiQuizLogo } from './AptiQuizLogo'
import type { AppScreen, QuizMode } from '../types/quiz'

export interface QuizNavMeta {
  currentQuestion: number
  totalQuestions: number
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
  quizMeta?: QuizNavMeta
}

export function Header({
  screen,
  isFullscreen,
  onToggleFullscreen,
  onGoHome,
  quizMeta,
}: HeaderProps) {
  if (screen === 'quiz' && quizMeta) {
    const isUrgent = quizMeta.mode === 'timed' && quizMeta.secondsLeft <= 5 && !quizMeta.isAnswered
    const progressPct = Math.round((quizMeta.currentQuestion / quizMeta.totalQuestions) * 100)

    return (
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Brand + Sheet Name */}
          <div className="flex min-w-0 items-center gap-3">
            <AptiQuizLogo compact />
            {quizMeta.fileName && (
              <>
                <span className="hidden h-5 w-px bg-slate-200 md:inline-block" />
                <span className="hidden max-w-[200px] items-center gap-1.5 truncate rounded-lg bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-600 md:inline-flex">
                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#1D6FE8]" />
                  <span className="truncate">{quizMeta.fileName}</span>
                </span>
              </>
            )}
          </div>

          {/* Center: Question Progress */}
          <div className="flex items-center">
            <div className="rounded-full border border-blue-200/80 bg-blue-50/80 px-3.5 py-1 text-xs font-bold text-[#142540] sm:px-4 sm:py-1.5 sm:text-sm">
              Question <span className="text-[#1D6FE8]">{quizMeta.currentQuestion}</span>{' '}
              <span className="font-medium text-slate-400">of</span> {quizMeta.totalQuestions}
            </div>
          </div>

          {/* Right: Timer + Fullscreen + Exit */}
          <div className="flex items-center gap-2">
            {quizMeta.mode === 'timed' ? (
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold tabular-nums transition-colors sm:text-sm ${
                  quizMeta.isAnswered
                    ? 'bg-slate-100 text-slate-600'
                    : isUrgent
                      ? 'animate-pulse bg-red-100 text-red-700 ring-1 ring-red-300'
                      : 'bg-[#142540] text-white'
                }`}
              >
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>
                  {quizMeta.isAnswered ? `Paused · ${quizMeta.secondsLeft}s` : `${quizMeta.secondsLeft}s`}
                </span>
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
                <InfinityIcon className="h-3.5 w-3.5" />
                <span>Practice Mode</span>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-[#1D6FE8] sm:px-3"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
              <span className="hidden lg:inline">
                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </span>
            </button>

            <button
              type="button"
              onClick={onGoHome}
              title="Exit Quiz"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:px-3"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>

        {/* Sleek Top Progress Line */}
        <div className="h-1 w-full bg-slate-100">
          <div
            className="h-full bg-gradient-to-r from-[#1E2B6F] via-[#1D6FE8] to-[#0EA57A] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>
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
