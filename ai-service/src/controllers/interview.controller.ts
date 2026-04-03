import { Request, Response } from 'express'
import {
  generateInterviewQuestions,
  evaluateAnswer,
  evaluateCode,
  generateInterviewFeedback,
  generateHint,
  streamFeedback,
} from '../services/interview.service'

// POST /api/interview/questions
export const generateQuestions = async (req: Request, res: Response) => {
  try {
    const { topic, difficulty, count, jobRole } = req.body

    if (!topic || !difficulty) {
      return res.status(400).json({ error: 'topic and difficulty are required' })
    }

    console.log(`🤖 Generating ${count || 5} ${difficulty} questions for ${topic}`)

    const questions = await generateInterviewQuestions(
      topic,
      difficulty,
      count || 5,
      jobRole || 'Software Engineer'
    )

    res.json({ success: true, data: questions })

  } catch (error: any) {
    console.error('❌ generateQuestions error:', error.message)
    res.status(500).json({ error: error.message })
  }
}

// POST /api/interview/evaluate/answer
export const evaluateVerbalAnswer = async (req: Request, res: Response) => {
  try {
    const { question, answer, expectedTopics, questionType } = req.body

    if (!question || !answer) {
      return res.status(400).json({ error: 'question and answer are required' })
    }

    const result = await evaluateAnswer(
      question,
      answer,
      expectedTopics || [],
      questionType || 'verbal'
    )

    res.json({ success: true, data: result })

  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
}

// POST /api/interview/evaluate/code
export const evaluateCodeAnswer = async (req: Request, res: Response) => {
  try {
    const { question, code, language, testResults } = req.body

    if (!question || !code || !language) {
      return res.status(400).json({ error: 'question, code, and language are required' })
    }

    const result = await evaluateCode(
      question,
      code,
      language,
      testResults || { passed: 0, total: 0 }
    )

    res.json({ success: true, data: result })

  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
}

// POST /api/interview/feedback
export const getOverallFeedback = async (req: Request, res: Response) => {
  try {
    const { topic, questions, answers, scores } = req.body

    const feedback = await generateInterviewFeedback(
      topic,
      questions,
      answers,
      scores
    )

    res.json({ success: true, data: feedback })

  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
}

// POST /api/interview/hint
export const getHint = async (req: Request, res: Response) => {
  try {
    const { question, attempt } = req.body

    const hint = await generateHint(question, attempt || '')

    res.json({ success: true, data: { hint } })

  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
}

// POST /api/interview/feedback/stream
// Streams response word-by-word using Server-Sent Events
export const streamFeedbackSSE = async (req: Request, res: Response) => {
  const { question, answer } = req.body

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  await streamFeedback(
    question,
    answer,
    (chunk) => {
      // Send each chunk to frontend
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`)
    },
    () => {
      // Signal completion
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
      res.end()
    }
  )
}