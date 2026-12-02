import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
} from 'lucide-react'
import type { OptionKey, QuestionResult, QuizConfig, QuizQuestion } from '../types/quiz'

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D']

export interface QuizStatusSnapshot {
  currentQuestion: number
  score: number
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
  const [draftSelection, setDraftSelection] = useState<OptionKey | null>(null)
  const [revealedByIndex, setRevealedByIndex] = useState<boolean[]>(() =>
    Array.from({ length: questions.length }, () => false)
  )
  const [answersByIndex, setAnswersByIndex] = useState<(QuestionResult | null)[]>(() =>
    Array.from({ length: questions.length }, () => null)
  )
  const [isRevisitingSkipped, setIsRevisitingSkipped] = useState(false)
  const [timeLeftMs, setTimeLeftMs] = useState(config.timePerQuestion * 1000)

  const currentQuestion = questions[currentIndex]
  const currentEntry = answersByIndex[currentIndex]
  const isRevealed = revealedByIndex[currentIndex]
  const submittedOption =
    currentEntry && (currentEntry.status === 'correct' || currentEntry.status === 'wrong')
      ? (currentEntry.selectedOption ?? null)
      : null
  const isLocked = submittedOption !== null || isRevealed
  const totalTimeMs = config.timePerQuestion * 1000
  const secondsLeft = Math.ceil(timeLeftMs / 1000)

  const score = answersByIndex.filter((r) => r?.status === 'correct').length

  // Sync live status to the top navigation bar
  useEffect(() => {
    onStatusChange({
      currentQuestion: currentIndex + 1,
      score,
      secondsLeft,
      isAnswered: isLocked,
    })
  }, [currentIndex, score, secondsLeft, isLocked, onStatusChange])

  // Keep refs for timer callback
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

  const goToNextOrRevisitSkipped = useCallback(
    (updatedAnswers: (QuestionResult | null)[]) => {
      // Standard forward pass
      if (!isRevisitingSkipped && currentIndex < questions.length - 1) {
        setDraftSelection(null)
        setTimeLeftMs(totalTimeMs)
        setCurrentIndex((idx) => idx + 1)
        return
      }

      // Check for any remaining skipped questions to revisit
      const nextSkippedIdx = updatedAnswers.findIndex(
        (entry, idx) =>
          idx !== currentIndex && (entry?.status === 'skipped' || entry === null)
      )

      if (nextSkippedIdx !== -1) {
        setIsRevisitingSkipped(true)
        setDraftSelection(null)
        setTimeLeftMs(totalTimeMs)
        setCurrentIndex(nextSkippedIdx)
        return
      }

      // All questions handled — go to Summary
      finalizeQuiz(updatedAnswers)
    },
    [currentIndex, finalizeQuiz, isRevisitingSkipped, questions.length, totalTimeMs]
  )

  // Countdown timer in Timed Mode (pauses when submitted or Show Answer clicked)
  useEffect(() => {
    if (config.mode !== 'timed' || isLocked) return

    const startTime = Date.now()
    const initialRemaining = timeLeftMs

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, initialRemaining - elapsed)
      setTimeLeftMs(remaining)

      if (remaining <= 0) {
        window.clearInterval(interval)
        const updated = [...answersRef.current]
        updated[currentIndex] = {
          questionId: currentQuestion.id,
          status: 'timed_out',
        }
        setAnswersByIndex(updated)
        goToNextOrRevisitSkipped(updated)
      }
    }, 100)

    return () => window.clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, isLocked, config.mode])

  const handleSelectRadio = (option: OptionKey) => {
    if (isLocked) return
    setDraftSelection(option)
  }

  const handleShowAnswer = () => {
    if (isLocked) return
    setRevealedByIndex((prev) => {
      const next = [...prev]
      next[currentIndex] = true
      return next
    })
    setAnswersByIndex((prev) => {
      const next = [...prev]
      if (!next[currentIndex]) {
        next[currentIndex] = {
          questionId: currentQuestion.id,
          status: 'skipped',
        }
      }
      return next
    })
  }

  const handleSubmit = () => {
    if (isLocked || !draftSelection) return
    const isCorrect = draftSelection === currentQuestion.correctOption
    setAnswersByIndex((prev) => {
      const next = [...prev]
      next[currentIndex] = {
        questionId: currentQuestion.id,
        status: isCorrect ? 'correct' : 'wrong',
        selectedOption: draftSelection,
      }
      return next
    })
  }

  const handleSkip = () => {
    if (isLocked) return
    const updated = [...answersByIndex]
    updated[currentIndex] = {
      questionId: currentQuestion.id,
      status: 'skipped',
    }
    setAnswersByIndex(updated)
    goToNextOrRevisitSkipped(updated)
  }

  const handleNext = () => {
    goToNextOrRevisitSkipped(answersByIndex)
  }

  const handlePrevious = () => {
    if (currentIndex === 0) return
    setDraftSelection(null)
    setTimeLeftMs(totalTimeMs)
    setCurrentIndex((idx) => idx - 1)
  }

  const timerPercent = config.mode === 'timed' ? Math.max(0, (timeLeftMs / totalTimeMs) * 100) : 100
  const isTimerUrgent = config.mode === 'timed' && secondsLeft <= 5 && !isLocked

  const remainingSkippedCount = answersByIndex.filter(
    (entry) => entry?.status === 'skipped'
  ).length

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10">
      {/* Exam-Style Question Card */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-md shadow-slate-200/60">
        {/* Timed Mode Countdown Strip */}
        {config.mode === 'timed' && (
          <div className="h-1 w-full bg-slate-100">
            <div
              className={`h-full transition-all duration-100 ease-linear ${
                isTimerUrgent ? 'bg-red-500' : 'bg-[#0EA57A]'
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        )}

        <div className="p-6 sm:p-9">
          {/* Status Tag when revisiting skipped questions */}
          {(isRevisitingSkipped || currentEntry?.status === 'skipped') && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                Skipped Question · Re-attempting ({remainingSkippedCount} left)
              </span>
              <button
                type="button"
                onClick={() => finalizeQuiz(answersByIndex)}
                className="text-xs font-semibold text-[#1D6FE8] hover:underline"
              >
                Finish & View Scoreboard
              </button>
            </div>
          )}

          {/* Question Text with bottom divider */}
          <h2 className="border-b border-slate-200 pb-4 text-base font-medium leading-relaxed text-slate-900 sm:text-lg">
            {currentQuestion.question}
          </h2>

          {/* Radio-style Options List */}
          <div className="mt-5 space-y-2.5">
            {OPTION_KEYS.map((key) => {
              const optionText = currentQuestion.options[key]
              const isSelectedDraft = !isLocked && draftSelection === key
              const isSubmittedSelected = submittedOption === key
              const isCorrectOption = currentQuestion.correctOption === key

              let rowClasses =
                'border-transparent hover:bg-slate-50 text-slate-800 cursor-pointer'
              let radioOuter = 'border-slate-300 bg-white'
              let radioInner = ''
              let badge: React.ReactNode = null

              if (isSelectedDraft) {
                rowClasses = 'border-blue-200 bg-blue-50/60 text-slate-900 cursor-pointer'
                radioOuter = 'border-[#1D6FE8] bg-white'
                radioInner = 'bg-[#1D6FE8]'
              }

              if (isLocked) {
                if (isSubmittedSelected && isCorrectOption) {
                  rowClasses = 'border-emerald-300 bg-emerald-50 text-emerald-950 cursor-default'
                  radioOuter = 'border-emerald-600 bg-emerald-600'
                  radioInner = 'bg-white'
                  badge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Correct!
                    </span>
                  )
                } else if (isSubmittedSelected && !isCorrectOption) {
                  rowClasses = 'border-red-300 bg-red-50 text-red-950 cursor-default'
                  radioOuter = 'border-red-600 bg-red-600'
                  radioInner = 'bg-white'
                  badge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      <XCircle className="h-3.5 w-3.5" />
                      Wrong!
                    </span>
                  )
                } else if (isCorrectOption) {
                  rowClasses = 'border-emerald-300 bg-emerald-50/70 text-emerald-950 cursor-default'
                  radioOuter = 'border-emerald-600 bg-emerald-600'
                  radioInner = 'bg-white'
                  badge = (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Correct Answer
                    </span>
                  )
                } else {
                  rowClasses = 'border-transparent text-slate-400 cursor-default opacity-75'
                  radioOuter = 'border-slate-200 bg-slate-50'
                }
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectRadio(key)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-all duration-150 ${rowClasses}`}
                >
                  <div className="flex items-center gap-3.5">
                    {/* Radio Circle */}
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${radioOuter}`}
                    >
                      {radioInner && <span className={`h-2 w-2 rounded-full ${radioInner}`} />}
                    </span>
                    <span className="text-sm font-normal sm:text-base">{optionText}</span>
                  </div>
                  {badge && <div className="shrink-0">{badge}</div>}
                </button>
              )
            })}
          </div>

          {/* Centered Action Buttons: SHOW ANSWER & SUBMIT (or NEXT) */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {!isLocked ? (
              <>
                <button
                  type="button"
                  onClick={handleShowAnswer}
                  className="min-w-[140px] rounded border border-[#1D6FE8] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1D6FE8] transition-colors hover:bg-blue-50"
                >
                  Show Answer
                </button>
                <button
                  type="button"
                  disabled={!draftSelection}
                  onClick={handleSubmit}
                  className="min-w-[140px] rounded bg-[#1D6FE8] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Submit
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded bg-[#1D6FE8] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-blue-700"
              >
                <span>
                  {!isRevisitingSkipped && currentIndex < questions.length - 1
                    ? 'Next Question'
                    : remainingSkippedCount > 0
                      ? 'Next Skipped'
                      : 'View Results'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Simple Explanation Box (revealed after Submit or Show Answer) */}
          {isLocked && currentQuestion.explanation && (
            <div className="animate-fade-slide-up mt-6 rounded-lg border border-blue-200/80 bg-blue-50/60 p-4">
              <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#142540]">
                <Lightbulb className="h-4 w-4 text-[#1D6FE8]" />
                <span>Simple Explanation</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Bottom Navigation Row: PREVIOUS on left, SKIP + helper note on right */}
          <div className="mt-8 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-start">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrevious}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {!isLocked && (
              <div className="flex w-full flex-col items-end sm:w-auto">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="min-w-[160px] rounded border border-[#1D6FE8] bg-white px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#1D6FE8] transition-colors hover:bg-blue-50"
                >
                  Skip
                </button>
                <p className="mt-1.5 text-right text-[11px] text-slate-500">
                  If you skip, you can attempt this question again after finishing all questions
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
