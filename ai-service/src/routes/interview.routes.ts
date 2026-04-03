import { Router } from 'express'
import {
  generateQuestions,
  evaluateVerbalAnswer,
  evaluateCodeAnswer,
  getOverallFeedback,
  getHint,
  streamFeedbackSSE,
} from '../controllers/interview.controller'

const router = Router()

router.post('/questions', generateQuestions)
router.post('/evaluate/answer', evaluateVerbalAnswer)
router.post('/evaluate/code', evaluateCodeAnswer)
router.post('/feedback', getOverallFeedback)
router.post('/hint', getHint)
router.post('/feedback/stream', streamFeedbackSSE)

export default router