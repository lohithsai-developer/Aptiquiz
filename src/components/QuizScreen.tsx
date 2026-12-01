import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  SkipForward,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
} from 'lucide-react'
import type { OptionKey, QuestionResult, QuizConfig, QuizQuestion } from '../types/quiz'

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D']

export interface QuizStatusSnapshot {
  currentQuestion: number
  secondsLeft: number
  isAnswered: boolean
}

interface QuizScreenProps {
  questions: QuizQuestion[]
  config: QuizConfig
  onStatusChange: (status: QuizStatusSnapshot) => void
  onComplete: (results: QuestionResult[]) => void
}

export function QuizScreen({
  questions,
  config,
  onStatusChange,
  onComplete,
}: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answersByIndex, setAnswersByIndex] = useState<(QuestionResult | null)[]>(() =>
    Array.from({ length: questions.length }, () => null)
  )
  const [timeLeftMs, setTimeLeftMs] = useState(config.timePerQuestion * 1000)

  const currentQuestion = questions[currentIndex]
  const currentEntry = answersByIndex[currentIndex]
  const selectedOption =
    currentEntry && (currentEntry.status === 'correct' || currentEntry.status === 'wrong')
      ? (currentEntry.selectedOption ?? null)
      : null
  const isAnswered = selectedOption !== null
  const isLastQuestion = currentIndex === questions.length - 1
  const totalTimeMs = config.timePerQuestion * 1000
  const secondsLeft = Math.ceil(timeLeftMs / 1000)

  // Sync live status to the top navigation bar
  useEffect(() => {
    onStatusChange({
      currentQuestion: currentIndex + 1,
      secondsLeft,
      isAnswered,
    })
  }, [currentIndex, secondsLeft, isAnswered, onStatusChange])

  // Keep a ref to latest answers so timeout callback never reads stale state
  const answersRef = useRef(answersByIndex)
  answersRef.current = answersByIndex

  const finalizeQuiz = useCallback(
    (finalAnswers: (QuestionResult | null)[]) => {
      const normalized: QuestionResult[] = questions.map((q, idx) => {
        return (
          finalAnswers[idx] ?? {
            questionId: q.id,
            status: 'skipped',
          }
        )
      })
      onComplete(normalized)
    },
    [onComplete, questions]
  )

  const recordAndAdvance = useCallback(
    (entry: QuestionResult) => {
      const updated = [...answersRef.current]
      updated[currentIndex] = entry
      setAnswersByIndex(updated)

      if (isLastQuestion) {
        finalizeQuiz(updated)
      } else {
        setTimeLeftMs(totalTimeMs)
        setCurrentIndex((idx) => idx + 1)
      }
    },
    [currentIndex, finalizeQuiz, isLastQuestion, totalTimeMs]
  )

  // Countdown timer in Timed Mode (pauses when answered)
  useEffect(() => {
    if (config.mode !== 'timed' || isAnswered) return

    const startTime = Date.now()
    const initialRemaining = timeLeftMs

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, initialRemaining - elapsed)
      setTimeLeftMs(remaining)

      if (remaining <= 0) {
        window.clearInterval(interval)
        recordAndAdvance({
          questionId: currentQuestion.id,
          status: 'timed_out',
        })
      }
    }, 100)

    return () => window.clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, isAnswered, config.mode])

  const handleSelectOption = (option: OptionKey) => {
    if (isAnswered) return
    const isCorrect = option === currentQuestion.correctOption
    setAnswersByIndex((prev) => {
      const next = [...prev]
      next[currentIndex] = {
        questionId: currentQuestion.id,
        status: isCorrect ? 'correct' : 'wrong',
        selectedOption: option,
      }
      return next
    })
  }

  const handlePrevious = () => {
    if (currentIndex === 0) return
    setTimeLeftMs(totalTimeMs)
    setCurrentIndex((idx) => idx - 1)
  }

  const handleSkip = () => {
    if (isAnswered) return
    recordAndAdvance({
      questionId: currentQuestion.id,
      status: 'skipped',
    })
  }

  const handleNext = () => {
    if (isLastQuestion) {
      finalizeQuiz(answersByIndex)
    } else {
      setTimeLeftMs(totalTimeMs)
      setCurrentIndex((idx) => idx + 1)
    }
  }

  const timerPercent = config.mode === 'timed' ? Math.max(0, (timeLeftMs / totalTimeMs) * 100) : 100
  const isTimerUrgent = config.mode === 'timed' && secondsLeft <= 5 && !isAnswered

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10">
      {/* Question Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Timed Mode Countdown Bar integrated cleanly at top of Question Card */}
        {config.mode === 'timed' && (
          <div className="h-1.5 w-full bg-slate-100">
            <div
              className={`h-full transition-all duration-100 ease-linear ${
                isTimerUrgent ? 'bg-red-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        )}

        <div className="p-5 sm:p-8 md:p-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D6FE8]">
              Question {currentIndex + 1} of {questions.length}
            </span>
            {currentEntry?.status === 'skipped' && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                Previously Skipped
              </span>
            )}
            {currentEntry?.status === 'timed_out' && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                Previously Timed Out
              </span>
            )}
          </div>

          <h2 className="text-lg font-bold leading-snug text-slate-900 sm:text-xl md:text-2xl">
            {currentQuestion.question}
          </h2>

          {/* Options Grid */}
          <div className="mt-6 grid gap-3 sm:mt-7">
            {OPTION_KEYS.map((key) => {
              const optionText = currentQuestion.options[key]
              const isSelected = selectedOption === key
              const isCorrectOption = currentQuestion.correctOption === key

              let cardStyle =
                'border-slate-200 bg-white hover:border-[#1D6FE8] hover:bg-blue-50/40 text-slate-800 cursor-pointer'
              let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200'
              let feedbackBadge: React.ReactNode = null

              if (isAnswered) {
                if (isSelected && isCorrectOption) {
                  cardStyle =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20 cursor-default'
                  badgeStyle = 'bg-emerald-600 text-white border-emerald-600'
                  feedbackBadge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Correct!
                    </span>
                  )
                } else if (isSelected && !isCorrectOption) {
                  cardStyle =
                    'border-red-500 bg-red-50 text-red-950 ring-2 ring-red-500/20 cursor-default'
                  badgeStyle = 'bg-red-600 text-white border-red-600'
                  feedbackBadge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      <XCircle className="h-3.5 w-3.5" />
                      Wrong!
                    </span>
                  )
                } else if (isCorrectOption) {
                  cardStyle =
                    'border-emerald-500 bg-emerald-50/80 text-emerald-950 ring-1 ring-emerald-500/20 cursor-default'
                  badgeStyle = 'bg-emerald-600 text-white border-emerald-600'
                  feedbackBadge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Correct Answer
                    </span>
                  )
                } else {
                  cardStyle = 'border-slate-200 bg-slate-50/60 text-slate-400 cursor-default opacity-75'
                  badgeStyle = 'bg-slate-100 text-slate-400 border-slate-200'
                }
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(key)}
                  className={`group flex w-full items-center justify-between gap-3 rounded-xl border-2 p-3.5 text-left transition-all duration-200 sm:p-4 ${cardStyle}`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-extrabold transition-colors ${badgeStyle}`}
                    >
                      {key}
                    </span>
                    <span className="text-sm font-medium sm:text-base">{optionText}</span>
                  </div>
                  {feedbackBadge && <div className="shrink-0">{feedbackBadge}</div>}
                </button>
              )
            })}
          </div>

          {/* Simple Explanation Box */}
          {isAnswered && currentQuestion.explanation && (
            <div className="animate-fade-slide-up mt-6 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-4 sm:p-5">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-indigo-900">
                <Lightbulb className="h-4 w-4 text-indigo-600" />
                <span>Simple Explanation</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrevious}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            {!isAnswered ? (
              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <SkipForward className="h-4 w-4" />
                <span>{isLastQuestion ? 'Skip & Finish' : 'Skip'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E2B6F] via-[#1D6FE8] to-[#0EA57A] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-blue-600/20 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <span>{isLastQuestion ? 'View Results' : 'Next'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
