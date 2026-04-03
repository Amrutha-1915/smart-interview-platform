import { chat, chatJSON, chatStream } from './openai.service'

// ─── TYPES ─────────────────────────────────────────────

export interface GeneratedQuestion {
  id: number
  question: string
  type: 'verbal' | 'coding' | 'system_design' | 'behavioral'
  difficulty: 'easy' | 'medium' | 'hard'
  expectedTopics: string[]  // what a good answer should cover
  timeLimit: number         // seconds
}

export interface EvaluationResult {
  score: number           // 0-100
  grade: string           // A, B, C, D, F
  strengths: string[]
  improvements: string[]
  detailedFeedback: string
  technicalAccuracy: number   // 0-100
  communicationScore: number  // 0-100
}

export interface InterviewFeedback {
  overallScore: number
  summary: string
  topStrengths: string[]
  topWeaknesses: string[]
  recommendation: 'Strong Hire' | 'Hire' | 'Consider' | 'No Hire'
  nextSteps: string[]
}

// ─── GENERATE QUESTIONS ────────────────────────────────

export async function generateInterviewQuestions(
  topic: string,
  difficulty: string,
  count: number = 5,
  jobRole: string = 'Software Engineer'
): Promise<GeneratedQuestion[]> {

  const messages = [
    {
      role: 'system' as const,
      content: `You are an expert technical interviewer at a top tech company.
You create challenging, fair, and relevant interview questions.
Always respond with valid JSON only — no extra text.`
    },
    {
      role: 'user' as const,
      content: `Generate ${count} interview questions for:
- Topic: ${topic}
- Difficulty: ${difficulty}
- Job Role: ${jobRole}

Return a JSON object with this exact structure:
{
  "questions": [
    {
      "id": 1,
      "question": "the question text",
      "type": "verbal|coding|system_design|behavioral",
      "difficulty": "easy|medium|hard",
      "expectedTopics": ["topic1", "topic2"],
      "timeLimit": 300
    }
  ]
}

Mix question types. Make them progressively harder. 
timeLimit is in seconds (300 = 5 minutes).`
    }
  ]

  const result = await chatJSON<{ questions: GeneratedQuestion[] }>(
    messages,
    { temperature: 0.7 }
  )

  return result.questions
}

// ─── EVALUATE ANSWER ───────────────────────────────────

export async function evaluateAnswer(
  question: string,
  userAnswer: string,
  expectedTopics: string[],
  questionType: string
): Promise<EvaluationResult> {

  const messages = [
    {
      role: 'system' as const,
      content: `You are a strict but fair technical interviewer.
Evaluate candidate answers objectively.
Always respond with valid JSON only.`
    },
    {
      role: 'user' as const,
      content: `Evaluate this interview answer:

QUESTION: ${question}
QUESTION TYPE: ${questionType}
EXPECTED TOPICS TO COVER: ${expectedTopics.join(', ')}

CANDIDATE'S ANSWER:
${userAnswer}

Return JSON with this exact structure:
{
  "score": 85,
  "grade": "B",
  "strengths": ["clear explanation", "good examples"],
  "improvements": ["missed time complexity", "could mention edge cases"],
  "detailedFeedback": "paragraph of detailed feedback...",
  "technicalAccuracy": 80,
  "communicationScore": 90
}

Score 0-100. Grade: A(90+), B(80+), C(70+), D(60+), F(below 60).`
    }
  ]

  return await chatJSON<EvaluationResult>(messages, { temperature: 0.2 })
}

// ─── EVALUATE CODE ─────────────────────────────────────

export async function evaluateCode(
  question: string,
  code: string,
  language: string,
  testResults: { passed: number; total: number }
): Promise<EvaluationResult> {

  const messages = [
    {
      role: 'system' as const,
      content: `You are a senior software engineer doing a code review.
Evaluate code quality, correctness, and efficiency.
Always respond with valid JSON only.`
    },
    {
      role: 'user' as const,
      content: `Review this code submission:

PROBLEM: ${question}
LANGUAGE: ${language}
TEST RESULTS: ${testResults.passed}/${testResults.total} tests passed

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON with this exact structure:
{
  "score": 75,
  "grade": "C",
  "strengths": ["correct logic", "clean variable names"],
  "improvements": ["O(n²) — could use hashmap for O(n)", "missing edge case for empty input"],
  "detailedFeedback": "detailed paragraph...",
  "technicalAccuracy": 70,
  "communicationScore": 80
}

Consider: correctness, time complexity, space complexity, 
code clarity, edge cases, and best practices.`
    }
  ]

  return await chatJSON<EvaluationResult>(messages, { temperature: 0.2 })
}

// ─── GENERATE OVERALL FEEDBACK ─────────────────────────

export async function generateInterviewFeedback(
  topic: string,
  questions: string[],
  answers: string[],
  scores: number[]
): Promise<InterviewFeedback> {

  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length

  // Build Q&A summary for GPT-4
  const qaSummary = questions.map((q, i) => (
    `Q${i+1}: ${q}\nScore: ${scores[i]}/100\nAnswer: ${answers[i]}`
  )).join('\n\n')

  const messages = [
    {
      role: 'system' as const,
      content: `You are a hiring manager giving final interview feedback.
Be honest, constructive, and specific.
Always respond with valid JSON only.`
    },
    {
      role: 'user' as const,
      content: `Generate overall interview feedback:

TOPIC: ${topic}
AVERAGE SCORE: ${avgScore.toFixed(1)}/100

INTERVIEW TRANSCRIPT:
${qaSummary}

Return JSON:
{
  "overallScore": 78,
  "summary": "2-3 sentence overall assessment...",
  "topStrengths": ["strength 1", "strength 2", "strength 3"],
  "topWeaknesses": ["weakness 1", "weakness 2"],
  "recommendation": "Hire",
  "nextSteps": ["Study system design", "Practice dynamic programming"]
}

Recommendation options: "Strong Hire", "Hire", "Consider", "No Hire"
Base recommendation on average score:
90+ = Strong Hire, 75+ = Hire, 60+ = Consider, below 60 = No Hire`
    }
  ]

  return await chatJSON<InterviewFeedback>(messages, { temperature: 0.3 })
}

// ─── GENERATE HINT ─────────────────────────────────────

// Give candidate a hint without giving away the answer
export async function generateHint(
  question: string,
  userAttempt: string
): Promise<string> {

  const messages = [
    {
      role: 'system' as const,
      content: `You are a helpful interviewer giving subtle hints.
Never give away the full answer. Guide the candidate to think correctly.
Keep hints to 2-3 sentences maximum.`
    },
    {
      role: 'user' as const,
      content: `Question: ${question}

Candidate's current attempt: ${userAttempt}

Give a subtle hint to guide them in the right direction.`
    }
  ]

  return await chat(messages, { temperature: 0.5, maxTokens: 150 })
}

// ─── STREAMING FEEDBACK ────────────────────────────────

// Stream feedback word by word to frontend
export async function streamFeedback(
  question: string,
  answer: string,
  onChunk: (text: string) => void,
  onDone: () => void
): Promise<void> {

  const messages = [
    {
      role: 'system' as const,
      content: `You are a technical interviewer giving verbal feedback on an answer.
Be conversational, encouraging but honest. 3-4 paragraphs.`
    },
    {
      role: 'user' as const,
      content: `Question: ${question}\n\nAnswer: ${answer}\n\nProvide detailed feedback.`
    }
  ]

  await chatStream(messages, onChunk, onDone)
}