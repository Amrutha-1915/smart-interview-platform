import OpenAI from 'openai'
import dotenv from 'dotenv'

dotenv.config()

// Validate API key exists
if (!process.env.OPENAI_API_KEY) {
  throw new Error('❌ OPENAI_API_KEY is missing from .env file')
}

// Single OpenAI instance — reuse everywhere
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export default openai