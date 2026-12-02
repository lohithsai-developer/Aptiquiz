import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { HomeScreen } from './components/HomeScreen'
import { QuizScreen, type QuizStatusSnapshot } from './components/QuizScreen'
import { SummaryScreen } from './components/SummaryScreen'
import type { AppScreen, QuestionResult, QuizConfig, QuizQuestion } from './types/quiz'

export function App() {
  const [screen, setScreen] = useState<AppScreen>('home')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [fileName, setFileName] = useState<string | null>(null)
  const [skippedRows, setSkippedRows] = useState(0)
  const [config, setConfig] = useState<QuizConfig>({
    mode: 'timed',
    timePerQuestion: 30,
  })
  const [results, setResults] = useState<QuestionResult[]>([])
  const [quizSessionKey, setQuizSessionKey] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [quizStatus, setQuizStatus] = useState<QuizStatusSnapshot>({
    currentQuestion: 1,
    score: 0,
    secondsLeft: 30,
    isAnswered: false,
  })

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore if browser blocks fullscreen outside user gesture
    }
  }, [])

  const exitFullscreenIfNeeded = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen()
      } catch {
        // Ignore
      }
    }
  }, [])

  const handleFileParsed = (
    parsedQuestions: QuizQuestion[],
    name: string,
    skipped: number
  ) => {
    setQuestions(parsedQuestions)
    setFileName(name)
    setSkippedRows(skipped)
  }

  const handleClearFile = () => {
    setQuestions([])
    setFileName(null)
    setSkippedRows(0)
  }

  const handleStartQuiz = () => {
    setResults([])
    setQuizStatus({
      currentQuestion: 1,
      score: 0,
      secondsLeft: config.timePerQuestion,
      isAnswered: false,
    })
    setQuizSessionKey((k) => k + 1)
    setScreen('quiz')
  }

  const handleQuizComplete = (finalResults: QuestionResult[]) => {
    setResults(finalResults)
    setScreen('summary')
  }

  const handleRestartSameQuiz = () => {
    setResults([])
    setQuizStatus({
      currentQuestion: 1,
      score: 0,
      secondsLeft: config.timePerQuestion,
      isAnswered: false,
    })
    setQuizSessionKey((k) => k + 1)
    setScreen('quiz')
  }

  const handleUploadNewSheet = () => {
    void exitFullscreenIfNeeded()
    setResults([])
    setQuestions([])
    setFileName(null)
    setSkippedRows(0)
    setScreen('home')
  }

  const handleGoHome = () => {
    void exitFullscreenIfNeeded()
    setResults([])
    setScreen('home')
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        screen={screen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onGoHome={handleGoHome}
        onEndPractice={() => {
          void exitFullscreenIfNeeded()
          setScreen('summary')
        }}
        quizMeta={
          screen === 'quiz'
            ? {
                currentQuestion: quizStatus.currentQuestion,
                totalQuestions: questions.length,
                score: quizStatus.score,
                mode: config.mode,
                secondsLeft: quizStatus.secondsLeft,
                isAnswered: quizStatus.isAnswered,
                fileName,
              }
            : undefined
        }
      />

      {screen === 'home' && (
        <HomeScreen
          questions={questions}
          fileName={fileName}
          skippedRows={skippedRows}
          config={config}
          onFileParsed={handleFileParsed}
          onClearFile={handleClearFile}
          onConfigChange={setConfig}
          onStartQuiz={handleStartQuiz}
        />
      )}

      {screen === 'quiz' && questions.length > 0 && (
        <QuizScreen
          key={quizSessionKey}
          questions={questions}
          config={config}
          onStatusChange={setQuizStatus}
          onComplete={handleQuizComplete}
        />
      )}

      {screen === 'summary' && (
        <SummaryScreen
          results={results}
          totalQuestions={questions.length}
          onRestart={handleRestartSameQuiz}
          onUploadNew={handleUploadNewSheet}
        />
      )}
    </div>
  )
}

export default App
