export const GEMINI_MODELS = [
  'gemini-2.0-flash',
  'gemini-1.5-pro',
  'gemini-1.5-flash',
] as const

export type GeminiModel = (typeof GEMINI_MODELS)[number]

type GeminiRequest = {
  apiKey: string
  model: GeminiModel
  message: string
  systemPrompt?: string
  history?: Array<{ role: 'user' | 'model'; text: string }>
}

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>
    }
  }>
  error?: { message?: string }
}

export async function generateGeminiResponse({
  apiKey,
  model,
  message,
  systemPrompt,
  history,
}: GeminiRequest): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: history?.length
          ? history.map(({ role, text }) => ({ role, parts: [{ text }] }))
          : [{ role: 'user', parts: [{ text: message }] }],
        ...(systemPrompt?.trim()
          ? { systemInstruction: { parts: [{ text: systemPrompt.trim() }] } }
          : {}),
      }),
      signal: AbortSignal.timeout(30_000),
    },
  )

  const result = await response.json() as GeminiResponse
  if (!response.ok) {
    throw new Error(result.error?.message || `Gemini API gagal (HTTP ${response.status}).`)
  }

  const text = result.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text ?? '')
    .join('')
    .trim()

  if (!text) throw new Error('Gemini tidak mengembalikan teks. Coba model atau prompt lain.')
  return text
}
