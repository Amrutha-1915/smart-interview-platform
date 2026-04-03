import { Request, Response } from 'express'
import { transcribeAudio } from '../services/whisper.service'

// POST /api/transcribe
export const transcribeAudioFile = async (req: Request, res: Response) => {
  try {
    // multer puts file info in req.file
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' })
    }

    const { language = 'en' } = req.body

    console.log(`🎤 Transcribing: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)}KB)`)

    const result = await transcribeAudio(req.file.path, language)

    console.log(`✅ Transcribed ${result.duration?.toFixed(1)}s of audio`)

    res.json({
      success: true,
      data: {
        text: result.text,
        duration: result.duration,
        language: result.language,
        wordCount: result.text.split(' ').length,
      }
    })

  } catch (error: any) {
    console.error('❌ Transcription error:', error.message)
    res.status(500).json({ error: error.message })
  }
}