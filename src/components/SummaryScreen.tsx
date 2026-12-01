import { CheckCircle2, XCircle, SkipForward, Trophy, RotateCcw, Upload } from 'lucide-react'
import type { QuestionResult } from '../types/quiz'

interface SummaryScreenProps {
  results: QuestionResult[]
  totalQuestions: number
  onRestart: () => void
  onUploadNew: () => void
}

export function SummaryScreen({
  results,
  totalQuestions,
  onRestart,
  onUploadNew,
}: SummaryScreenProps) {
  const correctCount = results.filter((r) => r.status === 'correct').length
  const wrongCount = results.filter((r) => r.status === 'wrong').length
  const skippedCount = results.filter(
    (r) => r.status === 'skipped' || r.status === 'timed_out'
  ).length

  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <section className="animate-fade-slide-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        {/* Header / Accuracy Hero */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1E2B6F] via-[#1D6FE8] to-[#0EA57A] text-white shadow-md shadow-blue-500/25">
            <Trophy className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#142540] sm:text-3xl">
            Quiz Complete!
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
            Here is how you performed across {totalQuestions}{' '}
            {totalQuestions === 1 ? 'question' : 'questions'}.
          </p>

          <div className="mt-6 inline-flex flex-col items-center rounded-2xl border border-blue-100 bg-blue-50/60 px-8 py-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D6FE8]">
              Overall Accuracy
            </span>
            <span className="mt-1 text-4xl font-extrabold text-[#142540] sm:text-5xl">
              {accuracy}%
            </span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {/* Total Correct */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-700">{correctCount}</p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Correct Answers
            </p>
          </div>

          {/* Total Wrong */}
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle className="h-5 w-5" />
            </div>
            <p className="text-2xl font-extrabold text-red-700">{wrongCount}</p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-red-800">
              Wrong Answers
            </p>
          </div>

          {/* Total Skipped / Timed Out */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <SkipForward className="h-5 w-5" />
            </div>
            <p className="text-2xl font-extrabold text-amber-700">{skippedCount}</p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Skipped / Timed Out
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onUploadNew}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" />
            <span>Upload New Sheet</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E2B6F] via-[#1D6FE8] to-[#0EA57A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:brightness-110 active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Same Quiz</span>
          </button>
        </div>
      </section>
    </main>
  )
}
