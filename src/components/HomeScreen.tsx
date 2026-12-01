import { useRef, useState } from 'react'
import {
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
  Copy,
  Check,
  Timer,
  Infinity as InfinityIcon,
  Play,
  X,
} from 'lucide-react'
import type { QuizConfig, QuizMode, QuizQuestion } from '../types/quiz'
import { downloadSampleTemplate, parseQuizFile } from '../utils/spreadsheet'

const AI_PDF_PROMPT = `Extract all the multiple-choice aptitude questions from the attached PDF and convert them into a downloadable CSV or Excel (.xlsx) file. Format the table with these exact 7 column headers: Question, Option A, Option B, Option C, Option D, Correct Answer, Explanation. Ensure the Correct Answer column contains only the exact text of the right option (or the letter A, B, C, or D) matching the options provided. In the Explanation column, write a short, simple 1–2 sentence explanation of how to solve the question (if not provided in the PDF, generate a clear, simple solution). Do not include question numbers in the Question column.`

const PRESET_DURATIONS = [15, 30, 60]

interface HomeScreenProps {
  questions: QuizQuestion[]
  fileName: string | null
  skippedRows: number
  config: QuizConfig
  onFileParsed: (questions: QuizQuestion[], fileName: string, skippedRows: number) => void
  onClearFile: () => void
  onConfigChange: (config: QuizConfig) => void
  onStartQuiz: () => void
}

export function HomeScreen({
  questions,
  fileName,
  skippedRows,
  config,
  onFileParsed,
  onClearFile,
  onConfigChange,
  onStartQuiz,
}: HomeScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPromptOpen, setIsPromptOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleFile = async (file: File) => {
    setError(null)
    setIsParsing(true)
    try {
      const result = await parseQuizFile(file)
      onFileParsed(result.questions, result.fileName, result.skippedRows)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse the uploaded file.')
    } finally {
      setIsParsing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      void handleFile(file)
    }
  }

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_PDF_PROMPT)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea')
      textarea.value = AI_PDF_PROMPT
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const setMode = (mode: QuizMode) => {
    onConfigChange({ ...config, mode })
  }

  const setDuration = (seconds: number) => {
    const clamped = Math.max(5, Math.min(300, Math.round(seconds || 30)))
    onConfigChange({ ...config, timePerQuestion: clamped })
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Intro */}
      <section className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/70 px-3.5 py-1 text-xs font-semibold text-[#142540] sm:hidden">
          Upload your sheets. Master aptitude at rapid-fire speed.
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#142540] sm:text-4xl">
          Turn Any Question Sheet into a{' '}
          <span className="bg-gradient-to-r from-[#1E2B6F] via-[#1D6FE8] to-[#0EA57A] bg-clip-text text-transparent">
            Rapid-Fire Quiz
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
          Drop your Excel or CSV file below, pick timed or practice mode, and get instant answer
          feedback with step-by-step explanations.
        </p>
      </section>

      {/* Upload & Template Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">1. Upload Your Question Sheet</h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Supports <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">.xlsx</code>,{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">.xls</code>, and{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">.csv</code> files
              (Explanation column is optional)
            </p>
          </div>

          <button
            type="button"
            onClick={downloadSampleTemplate}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-[#1D6FE8] transition-all hover:border-blue-300 hover:bg-blue-100/80 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            <span>Download Sample Template</span>
          </button>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              fileInputRef.current?.click()
            }
          }}
          className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 ${
            isDragging
              ? 'border-[#1D6FE8] bg-blue-50/70'
              : questions.length > 0
                ? 'border-emerald-300 bg-emerald-50/40 hover:border-emerald-400'
                : 'border-slate-300 bg-slate-50/60 hover:border-[#1D6FE8] hover:bg-blue-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void handleFile(file)
            }}
          />

          {isParsing ? (
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
              <p className="text-sm font-semibold text-slate-700">Parsing your spreadsheet...</p>
            </div>
          ) : questions.length > 0 && fileName ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                <span className="font-semibold text-slate-900">{fileName}</span>
              </div>
              <p className="text-sm font-bold text-emerald-700">
                {questions.length} valid {questions.length === 1 ? 'question' : 'questions'} detected
              </p>
              {skippedRows > 0 && (
                <p className="text-xs text-amber-700">
                  ({skippedRows} incomplete {skippedRows === 1 ? 'row' : 'rows'} skipped)
                </p>
              )}
              <div className="mt-2 flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500 underline-offset-2 group-hover:underline">
                  Click or drop another file to replace
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onClearFile()
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 transition-transform duration-200 group-hover:scale-110">
                <Upload className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800 sm:text-base">
                Drop your Excel or CSV file here, or{' '}
                <span className="text-indigo-600 underline decoration-indigo-300 underline-offset-4">
                  browse
                </span>
              </p>
              <p className="text-xs text-slate-500">
                Columns: Question, Option A, Option B, Option C, Option D, Correct Answer,
                Explanation (optional)
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Quiz Mode Configuration (Shown once a valid file is uploaded) */}
      {questions.length > 0 && (
        <section className="animate-fade-slide-up mt-6 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-bold text-slate-900">2. Choose Quiz Mode</h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Pick a rapid-fire timer or practice at your own pace.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {/* Timed Mode */}
            <button
              type="button"
              onClick={() => setMode('timed')}
              className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${
                config.mode === 'timed'
                  ? 'border-indigo-600 bg-indigo-50/60 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                  <Timer className="h-5 w-5 text-indigo-600" />
                  Timed Mode (Rapid Fire)
                </span>
                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    config.mode === 'timed'
                      ? 'border-indigo-600 bg-indigo-600 ring-2 ring-indigo-200'
                      : 'border-slate-300'
                  }`}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Countdown per question. Unanswered questions auto-skip when time runs out.
              </p>
            </button>

            {/* Untimed Mode */}
            <button
              type="button"
              onClick={() => setMode('untimed')}
              className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${
                config.mode === 'untimed'
                  ? 'border-indigo-600 bg-indigo-50/60 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                  <InfinityIcon className="h-5 w-5 text-indigo-600" />
                  Untimed Mode (Practice)
                </span>
                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    config.mode === 'untimed'
                      ? 'border-indigo-600 bg-indigo-600 ring-2 ring-indigo-200'
                      : 'border-slate-300'
                  }`}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                No countdown timer. Take your time to solve and review explanations carefully.
              </p>
            </button>
          </div>

          {/* Timer Duration Picker */}
          {config.mode === 'timed' && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Seconds per question:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDuration(sec)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                      config.timePerQuestion === sec
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={5}
                    max={300}
                    value={config.timePerQuestion}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    aria-label="Custom timer duration in seconds"
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-center text-xs font-bold text-slate-800 focus:border-indigo-500 focus:outline-none sm:text-sm"
                  />
                  <span className="text-xs font-medium text-slate-500">sec</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onStartQuiz}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E2B6F] via-[#1D6FE8] to-[#0EA57A] px-6 py-3.5 text-base font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:brightness-110 active:scale-[0.99] sm:w-auto"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Start Quiz ({questions.length} Questions)</span>
            </button>
          </div>
        </section>
      )}

      {/* Collapsible AI PDF-to-Sheet Prompt Section */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setIsPromptOpen((prev) => !prev)}
          aria-expanded={isPromptOpen}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 sm:px-7"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Have a PDF? Convert it to a Sheet with AI
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Use our ready-to-copy prompt with ChatGPT, Gemini, or Claude
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
              isPromptOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isPromptOpen && (
          <div className="animate-fade-slide-up border-t border-slate-100 px-5 pb-6 pt-4 sm:px-7">
            <ol className="mb-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-3 sm:gap-4 sm:text-sm">
              <li className="rounded-xl bg-slate-50 p-3">
                <span className="font-bold text-indigo-600">1.</span> Copy the prompt below.
              </li>
              <li className="rounded-xl bg-slate-50 p-3">
                <span className="font-bold text-indigo-600">2.</span> Paste it into ChatGPT, Gemini,
                or Claude along with your PDF of questions.
              </li>
              <li className="rounded-xl bg-slate-50 p-3">
                <span className="font-bold text-indigo-600">3.</span> Download the generated
                CSV/Excel file and upload it above.
              </li>
            </ol>

            <div className="relative rounded-xl border border-slate-800 bg-slate-900 p-4 text-slate-100">
              <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  AI Conversion Prompt
                </span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    copied
                      ? 'bg-emerald-500 text-white'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
                {AI_PDF_PROMPT}
              </pre>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
