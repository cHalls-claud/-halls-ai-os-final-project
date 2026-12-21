import { NextResponse } from 'next/server'
import { generateGeminiResponse, GEMINI_MODELS, type GeminiModel } from '@/lib/gemini'

type ChatRequest = {
  action?: 'chat' | 'test'
  message?: string
  model?: string
  apiKey?: string
  accessCode?: string
  systemPrompt?: string
  history?: Array<{ role: 'user' | 'model'; text: string }>
}

function getApiKey(requestKey?: string) {
  return requestKey?.trim()
    || process.env.GOOGLE_GENERATIVE_AI_API_KEY
    || process.env.GEMINI_API_KEY
}

export async function POST(request: Request) {
  let body: ChatRequest
  try {
    body = await request.json() as ChatRequest
  } catch {
    return NextResponse.json({ error: 'Body permintaan tidak valid.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Body permintaan tidak valid.' }, { status: 400 })
  }
  if (
    (body.apiKey !== undefined && typeof body.apiKey !== 'string')
    || (body.accessCode !== undefined && typeof body.accessCode !== 'string')
    || (body.systemPrompt !== undefined && typeof body.systemPrompt !== 'string')
    || (body.message !== undefined && typeof body.message !== 'string')
    || (body.model !== undefined && typeof body.model !== 'string')
  ) {
    return NextResponse.json({ error: 'Format permintaan tidak valid.' }, { status: 400 })
  }

  if (
    body.history !== undefined
    && (!Array.isArray(body.history) || body.history.some((entry) => (
      !entry
      || (entry.role !== 'user' && entry.role !== 'model')
      || typeof entry.text !== 'string'
    )))
  ) {
    return NextResponse.json({ error: 'Riwayat percakapan tidak valid.' }, { status: 400 })
  }

  if (process.env.ACCESS_CODE && body.accessCode !== process.env.ACCESS_CODE) {
    return NextResponse.json({ error: 'ACCESS_CODE tidak cocok. Periksa Settings.' }, { status: 401 })
  }

  const apiKey = getApiKey(body.apiKey)
  if (!apiKey) {
    return NextResponse.json(
      { error: 'API Key belum diisi, buka Settings.' },
      { status: 400 },
    )
  }

  const model = body.model || 'gemini-2.0-flash'
  if (!GEMINI_MODELS.includes(model as GeminiModel)) {
    return NextResponse.json({ error: 'Model Gemini tidak didukung.' }, { status: 400 })
  }

  const action = body.action ?? 'chat'
  const message = action === 'test'
    ? 'Reply briefly to confirm that the Gemini connection is working.'
    : body.message?.trim()

  if (action !== 'chat' && action !== 'test') {
    return NextResponse.json({ error: 'Aksi permintaan tidak valid.' }, { status: 400 })
  }
  if (!message) {
    return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 })
  }

  try {
    const text = await generateGeminiResponse({
      apiKey,
      model: model as GeminiModel,
      message,
      systemPrompt: body.systemPrompt,
      history: action === 'chat' ? body.history : undefined,
    })
    return NextResponse.json({ text })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Tidak dapat menghubungi Gemini.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
