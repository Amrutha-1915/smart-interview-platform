import openai from '../utils/openaiClient'

// ─── TYPES ─────────────────────────────────────────────

interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface ChatOptions {
  temperature?: number   // 0 = focused/deterministic, 1 = creative/random
  maxTokens?: number     // max length of response
  model?: string
}

// ─── BASIC CHAT ────────────────────────────────────────

// The fundamental function — send messages, get response
export async function chat(
  messages: Message[],
  options: ChatOptions = {}
): Promise<string> {
  const {
    temperature = 0.7,
    maxTokens = 1000,
    model = process.env.OPENAI_MODEL || 'gpt-4o',
  } = options

  try {
    const response = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    })

    // Extract the text from the response
    const content = response.choices[0]?.message?.content

    if (!content) {
      throw new Error('No response from OpenAI')
    }

    return content

  } catch (error: any) {
    // Handle specific OpenAI errors
    if (error?.status === 401) {
      throw new Error('Invalid OpenAI API key')
    }
    if (error?.status === 429) {
      throw new Error('OpenAI rate limit exceeded — try again in a moment')
    }
    if (error?.status === 500) {
      throw new Error('OpenAI server error — try again later')
    }
    throw error
  }
}

// ─── JSON RESPONSE ─────────────────────────────────────

// When you need structured data back (not just text)
export async function chatJSON<T>(
  messages: Message[],
  options: ChatOptions = {}
): Promise<T> {
  const response = await openai.chat.completions.create({
    model: options.model || process.env.OPENAI_MODEL || 'gpt-4o',
    messages,
    temperature: options.temperature ?? 0.3,
    max_tokens: options.maxTokens || 2000,
    response_format: { type: 'json_object' }, // forces JSON output
  })

  const content = response.choices[0]?.message?.content

  if (!content) {
    throw new Error('No response from OpenAI')
  }

  try {
    return JSON.parse(content) as T
  } catch {
    throw new Error('OpenAI returned invalid JSON')
  }
}

// ─── STREAMING ─────────────────────────────────────────

// Stream response word by word (like ChatGPT typing effect)
export async function chatStream(
  messages: Message[],
  onChunk: (chunk: string) => void,  // called for each word/chunk
  onDone: () => void
): Promise<void> {
  const stream = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o',
    messages,
    stream: true,  // enable streaming
  })

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || ''
    if (text) {
      onChunk(text)  // send each piece as it arrives
    }
  }

  onDone()
}