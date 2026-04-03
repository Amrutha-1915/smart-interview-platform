import openai from '../utils/openaiClient'
import * as fs from 'fs'
import * as path from 'path'

// ─── TYPES ─────────────────────────────────────────────

export interface TranscriptionResult {
  text: string           // full transcript
  duration?: number      // audio length in seconds
  language?: string      // detected language
}

// ─── TRANSCRIBE AUDIO FILE ─────────────────────────────

export async function transcribeAudio(
  filePath: string,
  language: string = 'en'
): Promise<TranscriptionResult> {

  // Check file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`Audio file not found: ${filePath}`)
  }

  // Check file size (Whisper limit is 25MB)
  const stats = fs.statSync(filePath)
  const fileSizeMB = stats.size / (1024 * 1024)

  if (fileSizeMB > 25) {
    throw new Error(`File too large: ${fileSizeMB.toFixed(1)}MB (max 25MB)`)
  }

  try {
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: process.env.WHISPER_MODEL || 'whisper-1',
      language,
      response_format: 'verbose_json',  // get extra info like duration
    })

    return {
      text: transcription.text,
      duration: (transcription as any).duration,
      language: (transcription as any).language,
    }

  } finally {
    // Always clean up the uploaded file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
      console.log(`🗑️  Deleted temp file: ${filePath}`)
    }
  }
}

// ─── TRANSCRIBE BUFFER ─────────────────────────────────

// When you have audio data in memory (not saved to disk)
export async function transcribeBuffer(
  buffer: Buffer,
  filename: string = 'audio.webm'
): Promise<TranscriptionResult> {

  // Save buffer to temp file first (OpenAI SDK needs a file)
  const tempPath = path.join('uploads', `temp_${Date.now()}_${filename}`)
  fs.writeFileSync(tempPath, buffer)

  return transcribeAudio(tempPath)
}