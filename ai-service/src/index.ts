import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import { internalAuth } from './middleware/internalAuth'
import interviewRoutes from './routes/interview.routes'
import whisperRoutes from './routes/whisper.routes'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// ─── MIDDLEWARE ────────────────────────────────────────
app.use(helmet())
app.use(morgan('dev'))
app.use(cors({
  origin: ['http://localhost:4000'],  // only /server can call this
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))

// ─── HEALTH CHECK ──────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ai-service',
    model: process.env.OPENAI_MODEL,
    timestamp: new Date().toISOString(),
  })
})

// ─── PROTECTED ROUTES ──────────────────────────────────
// All routes below require the internal secret header
app.use('/api/interview', internalAuth, interviewRoutes)
app.use('/api/transcribe', internalAuth, whisperRoutes)

// ─── ERROR HANDLER ─────────────────────────────────────
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Error:', err.message)
  res.status(500).json({ error: err.message })
})

// ─── START ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ AI Service running on http://localhost:${PORT}`)
  console.log(`🤖 Model: ${process.env.OPENAI_MODEL}`)
  console.log(`🎤 Whisper: ${process.env.WHISPER_MODEL}`)
})