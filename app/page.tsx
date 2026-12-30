'use client'

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
import Link from 'next/link'

type Model = {
  id: string
  name: string
  badge: string
  color: string
  description: string
}

type Message = {
  role: 'user' | 'assistant'
  text: string
  isError?: boolean
}

const models: Model[] = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', badge: '✳', color: 'blue', description: 'Cepat untuk penggunaan sehari-hari' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', badge: '✳', color: 'purple', description: 'Penalaran dan tugas kompleks' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', badge: '✳', color: 'cyan', description: 'Respons cepat dan hemat biaya' },
]

type ChatSettings = {
  apiKey: string
  accessCode: string
  systemPrompt: string
}

const settingsStorageKey = 'halls-ai-settings'

const suggestions = [
  { icon: '✦', title: 'Help me write', prompt: 'Help me write a clear, engaging introduction for my project.' },
  { icon: '⌘', title: 'Write some code', prompt: 'Help me build a simple responsive navigation bar in React.' },
  { icon: '◉', title: 'Explore an idea', prompt: 'Give me three creative ideas for a small weekend project.' },
  { icon: '↗', title: 'Summarize a topic', prompt: 'Explain how generative AI works in simple terms.' },
]

export default function Home() {
  const [selectedModel, setSelectedModel] = useState(models[0])
  const [modelMenuAnchor, setModelMenuAnchor] = useState<'selector' | 'composer' | null>(null)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [settings, setSettings] = useState<ChatSettings>({ apiKey: '', accessCode: '', systemPrompt: '' })
  const [isLoading, setIsLoading] = useState(false)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const conversationEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(settingsStorageKey)
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings) as Partial<ChatSettings>
        setSettings({
          apiKey: parsed.apiKey ?? '',
          accessCode: parsed.accessCode ?? '',
          systemPrompt: parsed.systemPrompt ?? '',
        })
      }
    } catch {
      localStorage.removeItem(settingsStorageKey)
    }
  }, [])

  useEffect(() => {
    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setMessages([])
        setDraft('')
        composerRef.current?.focus()
      }
      if (event.key === 'Escape') setModelMenuAnchor(null)
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, isLoading])

  function startNewChat() {
    setMessages([])
    setDraft('')
  }

  async function submitMessage(event?: FormEvent) {
    event?.preventDefault()
    const text = draft.trim()
    if (!text || isLoading) return

    setMessages((current) => [...current, { role: 'user', text }])
    setDraft('')
    setIsLoading(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          model: selectedModel.id,
          apiKey: settings.apiKey,
          accessCode: settings.accessCode,
          systemPrompt: settings.systemPrompt,
          history: [
            ...messages.filter((message) => !message.isError).map((message) => ({
              role: message.role === 'assistant' ? 'model' : 'user',
              text: message.text,
            })),
            { role: 'user', text },
          ],
        }),
      })
      const result = await response.json() as { text?: string; error?: string }
      if (!response.ok) throw new Error(result.error || 'Permintaan ke Gemini gagal.')
      const reply = result.text
      if (!reply) throw new Error('Gemini tidak mengembalikan jawaban.')
      setMessages((current) => [...current, { role: 'assistant', text: reply }])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', text: error instanceof Error ? error.message : 'Terjadi kesalahan saat menghubungi Gemini.', isError: true },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  function chooseSuggestion(prompt: string) {
    setDraft(prompt)
    composerRef.current?.focus()
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Halls AI home">
          <span className="brand-mark">h</span>
          <span>halls<span className="brand-light">.ai</span></span>
        </Link>

        <button className="new-chat-button" onClick={startNewChat}>
          <span className="plus-icon">＋</span> New chat <span className="shortcut">⌘ K</span>
        </button>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>
          <button className="nav-item active"><span className="nav-icon">◈</span> Chat</button>
          <Link className="nav-item settings-nav" href="/settings"><span className="nav-icon">⚙</span> Settings</Link>
        </div>

      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>Chat</strong></div>
          <div className="topbar-actions">
            <Link className="settings-link" href="/settings">Settings</Link>
          </div>
        </header>

        <div className={`chat-area ${messages.length ? 'chat-area-active' : ''}`}>
          {messages.length === 0 ? (
            <div className="welcome-content">
              <div className="welcome-kicker"><span className="sparkle">✳</span> YOUR AI WORKSPACE</div>
              <h1>Satu ruang.<br /><span>Terhubung ke Gemini.</span></h1>
              <p className="welcome-subtitle">Pilih model Gemini dan mulai percakapan baru.</p>

              <div className="model-selector-wrap">
                <button className="model-selector" onClick={() => setModelMenuAnchor((anchor) => anchor === 'selector' ? null : 'selector')} aria-expanded={modelMenuAnchor === 'selector'}>
                  <span className={`model-mark ${selectedModel.color}`}>{selectedModel.badge}</span>
                  <span className="selected-model-copy"><small>CHAT WITH</small><strong>{selectedModel.name}</strong></span>
                  <span className="selector-chevron">{modelMenuAnchor === 'selector' ? '⌃' : '⌄'}</span>
                </button>
                {modelMenuAnchor === 'selector' && (
                  <div className="model-menu">
                    <div className="menu-heading">PILIH MODEL <span>3 tersedia</span></div>
                    {models.map((model) => (
                      <button
                        key={model.id}
                        className={`model-option ${selectedModel.id === model.id ? 'model-option-selected' : ''}`}
                        onClick={() => { setSelectedModel(model); setModelMenuAnchor(null) }}
                      >
                        <span className={`model-mark ${model.color}`}>{model.badge}</span>
                        <span className="option-copy"><strong>{model.name}</strong><small>Google · {model.description}</small></span>
                        {selectedModel.id === model.id && <span className="checkmark">✓</span>}
                      </button>
                    ))}
                    <div className="menu-footnote">Atur koneksi Gemini di Settings.</div>
                  </div>
                )}
              </div>

              <div className="suggestions">
                <div className="suggestion-heading">A GOOD PLACE TO START <span>↘</span></div>
                <div className="suggestion-grid">
                  {suggestions.map((suggestion) => (
                    <button className="suggestion-card" key={suggestion.title} onClick={() => chooseSuggestion(suggestion.prompt)}>
                      <span className="suggestion-icon">{suggestion.icon}</span>
                      <span>{suggestion.title}</span>
                      <span className="suggestion-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="conversation">
              <div className="conversation-model">
                <span className={`model-mark small-mark ${selectedModel.color}`}>{selectedModel.badge}</span>
                <span>{selectedModel.name}</span>
              </div>
              {messages.map((message, index) => (
                <article className={`message ${message.role} ${message.isError ? 'message-error' : ''}`} key={`${index}-${message.role}`}>
                  {message.role === 'assistant' && <span className={`model-mark message-mark ${selectedModel.color}`}>{selectedModel.badge}</span>}
                  <div className="message-content">
                    {message.role === 'assistant' && <strong className="assistant-name">Gemini <span>· {selectedModel.name}</span></strong>}
                    <p>{message.text}</p>
                  </div>
                </article>
              ))}
              <div ref={conversationEndRef} />
            </div>
          )}

          <div className="composer-wrap">
            <form className="composer" onSubmit={submitMessage}>
              <textarea
                ref={composerRef}
                aria-label="Message Halls AI"
                placeholder="Ask anything, or start with an idea..."
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onComposerKeyDown}
                rows={2}
              />
              <div className="composer-toolbar">
                <div className="composer-tools">
                  <button type="button" className="model-chip" onClick={() => setModelMenuAnchor((anchor) => anchor === 'composer' ? null : 'composer')}>
                    <span className={`tiny-model-dot ${selectedModel.color}`} />{selectedModel.name}<span className="tiny-chevron">⌄</span>
                  </button>
                  {modelMenuAnchor === 'composer' && (
                    <div className="model-menu composer-menu">
                      <div className="menu-heading">PILIH MODEL <span>3 tersedia</span></div>
                      {models.map((model) => (
                        <button key={model.id} className={`model-option ${selectedModel.id === model.id ? 'model-option-selected' : ''}`} onClick={() => { setSelectedModel(model); setModelMenuAnchor(null) }} type="button">
                          <span className={`model-mark ${model.color}`}>{model.badge}</span>
                          <span className="option-copy"><strong>{model.name}</strong><small>Google · {model.description}</small></span>
                          {selectedModel.id === model.id && <span className="checkmark">✓</span>}
                        </button>
                      ))}
                      <div className="menu-footnote">Atur koneksi Gemini di Settings.</div>
                    </div>
                  )}
                </div>
                <div className="send-area">
                  <span className="enter-hint">↵ to send</span>
                  <button type="submit" className="send-button" disabled={!draft.trim() || isLoading} aria-label="Send message">{isLoading ? '…' : '↑'}</button>
                </div>
              </div>
            </form>
            <p className="disclaimer">{isLoading ? 'Gemini sedang menyiapkan jawaban…' : 'Gemini dapat membuat kesalahan. Periksa informasi penting.'} <span>·</span> Enter untuk kirim, Shift + Enter untuk baris baru</p>
          </div>
        </div>
      </section>
    </main>
  )
}
