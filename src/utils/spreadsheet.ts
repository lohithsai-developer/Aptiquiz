import * as XLSX from 'xlsx'
import type { OptionKey, QuizQuestion } from '../types/quiz'

export interface ParseResult {
  questions: QuizQuestion[]
  skippedRows: number
  fileName: string
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D']

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, ' ')
}

function findColumnKey(headers: string[], candidates: string[]): string | undefined {
  for (const candidate of candidates) {
    const found = headers.find((h) => normalizeHeader(h) === candidate)
    if (found) return found
  }
  return undefined
}

/**
 * Resolves Correct Answer whether the sheet provides a letter ('A', 'B', 'C', 'D', 'Option A', 'A)')
 * or the exact/trimmed full text of one of the four options.
 */
function resolveCorrectOption(
  rawAnswer: string,
  options: Record<OptionKey, string>
): OptionKey | null {
  const cleaned = rawAnswer.trim()
  if (!cleaned) return null

  // 1. Direct letter match: "A", "b", "A.", "A)", "Option A"
  const upper = cleaned.toUpperCase()
  if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') {
    return upper
  }

  const optionPrefixMatch = upper.match(/^(?:OPTION\s+)?([ABCD])(?:[.):\s]|$)/)
  if (optionPrefixMatch) {
    const letter = optionPrefixMatch[1] as OptionKey
    // Make sure it's not actually a full-text answer starting with A/B/C/D followed by a word,
    // unless it literally matched "OPTION X" or "X." / "X)"
    if (
      upper.startsWith('OPTION ') ||
      /^[ABCD][.):]$/.test(upper) ||
      /^[ABCD][.):]\s/.test(upper)
    ) {
      return letter
    }
  }

  // 2. Full option text match (case-insensitive, normalized whitespace)
  const normAnswer = cleaned.toLowerCase().replace(/\s+/g, ' ')
  for (const key of OPTION_KEYS) {
    const normOption = options[key].trim().toLowerCase().replace(/\s+/g, ' ')
    if (normOption && normOption === normAnswer) {
      return key
    }
  }

  return null
}

export async function parseQuizFile(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })

  const firstSheetName = workbook.SheetNames[0]
  if (!firstSheetName) {
    throw new Error('The uploaded file does not contain any sheets.')
  }

  const sheet = workbook.Sheets[firstSheetName]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  })

  if (!rows.length) {
    throw new Error('The spreadsheet is empty. Please upload a sheet with quiz questions.')
  }

  const headers = Object.keys(rows[0])
  const questionCol = findColumnKey(headers, ['question', 'questions', 'q'])
  const optACol = findColumnKey(headers, ['option a', 'a', 'opt a'])
  const optBCol = findColumnKey(headers, ['option b', 'b', 'opt b'])
  const optCCol = findColumnKey(headers, ['option c', 'c', 'opt c'])
  const optDCol = findColumnKey(headers, ['option d', 'd', 'opt d'])
  const answerCol = findColumnKey(headers, ['correct answer', 'answer', 'correct', 'ans'])
  const explanationCol = findColumnKey(headers, ['explanation', 'solution', 'reason'])

  const missingCols: string[] = []
  if (!questionCol) missingCols.push('Question')
  if (!optACol) missingCols.push('Option A')
  if (!optBCol) missingCols.push('Option B')
  if (!optCCol) missingCols.push('Option C')
  if (!optDCol) missingCols.push('Option D')
  if (!answerCol) missingCols.push('Correct Answer')

  if (missingCols.length > 0) {
    throw new Error(
      `Missing required column(s): ${missingCols.join(', ')}. Download the sample template to see the expected format.`
    )
  }

  const questions: QuizQuestion[] = []
  let skippedRows = 0

  for (const row of rows) {
    const questionText = String(row[questionCol!] ?? '').trim()
    const optA = String(row[optACol!] ?? '').trim()
    const optB = String(row[optBCol!] ?? '').trim()
    const optC = String(row[optCCol!] ?? '').trim()
    const optD = String(row[optDCol!] ?? '').trim()
    const rawAnswer = String(row[answerCol!] ?? '').trim()
    const explanation = explanationCol ? String(row[explanationCol] ?? '').trim() : ''

    if (!questionText || !optA || !optB || !optC || !optD || !rawAnswer) {
      skippedRows++
      continue
    }

    const options: Record<OptionKey, string> = {
      A: optA,
      B: optB,
      C: optC,
      D: optD,
    }

    const correctOption = resolveCorrectOption(rawAnswer, options)
    if (!correctOption) {
      skippedRows++
      continue
    }

    questions.push({
      id: questions.length + 1,
      question: questionText,
      options,
      correctOption,
      explanation: explanation || undefined,
    })
  }

  if (questions.length === 0) {
    throw new Error(
      'No valid questions were found. Check that every row has Question, Options A–D, and a valid Correct Answer (letter A–D or exact option text).'
    )
  }

  return {
    questions,
    skippedRows,
    fileName: file.name,
  }
}

export function downloadSampleTemplate(): void {
  const sampleRows = [
    {
      Question: 'A train running at 72 km/h crosses a pole in 15 seconds. What is the length of the train?',
      'Option A': '250 m',
      'Option B': '300 m',
      'Option C': '320 m',
      'Option D': '350 m',
      'Correct Answer': 'B',
      Explanation: 'Convert 72 km/h to m/s by multiplying by 5/18, which gives 20 m/s. Distance = Speed × Time = 20 × 15 = 300 m.',
    },
    {
      Question: 'If the price of an item increases by 20% and then decreases by 20%, what is the net percentage change?',
      'Option A': 'No change',
      'Option B': '4% increase',
      'Option C': '4% decrease',
      'Option D': '2% decrease',
      'Correct Answer': '4% decrease',
      Explanation: 'Let the original price be 100. After a 20% increase it becomes 120, and a 20% decrease on 120 reduces it by 24 to 96, which is a 4% net decrease.',
    },
    {
      Question: 'A and B together can complete a piece of work in 12 days, while A alone can do it in 20 days. How many days will B alone take?',
      'Option A': '25 days',
      'Option B': '30 days',
      'Option C': '32 days',
      'Option D': '40 days',
      'Correct Answer': 'B',
      Explanation: "B's 1-day work = (1/12) - (1/20) = (5 - 3)/60 = 2/60 = 1/30. Therefore, B alone takes 30 days.",
    },
    {
      Question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
      'Option A': '95',
      'Option B': '115',
      'Option C': '127',
      'Option D': '131',
      'Correct Answer': '127',
      Explanation: 'Each term is double the previous term plus 1 (3×2+1=7, 7×2+1=15, ..., 63×2+1=127).',
    },
    {
      Question: 'A shopkeeper sells an article for ₹540 at a profit of 20%. What was its cost price?',
      'Option A': '₹420',
      'Option B': '₹440',
      'Option C': '₹450',
      'Option D': '₹480',
      'Correct Answer': 'C',
      Explanation: 'Selling Price = 120% of Cost Price, so Cost Price = 540 / 1.2 = ₹450.',
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows)
  worksheet['!cols'] = [
    { wch: 52 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 64 },
  ]
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions')
  XLSX.writeFile(workbook, 'AptiQuiz_Sample_Template.xlsx')
}
