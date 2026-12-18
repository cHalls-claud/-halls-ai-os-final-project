'use client'

import { FormEvent, KeyboardEvent, useState } from 'react'

type Model = {
  id: string
  name: string
  provider: string
  badge: string
  color: string
  description: string
}

type Message = {
  role: 'user' | 'assistant'
  text: string
}

const models: Model[] = [
  { id: 'halls', name: 'Halls Assistant', provider: 'Halls AI', badge: 'H', color: 'violet', description: 'Everyday help, made simple' },
  { id: 'gemini', name: 'Gemini 2.5 Pro', provider: 'Google', badge: '✳', color: 'blue', description: 'Research, reasoning & creativity' },
  { id: 'claude', name: 'Claude Sonnet 4', provider: 'Anthropic', badge: 'A', color: 'orange', description: 'Writing, analysis & coding' },
  { id: 'gpt', name: 'GPT-4o', provider: 'OpenAI', badge: '◎', color: 'green', description: 'Versatile help for any task' },
  { id: 'deepseek', name: 'DeepSeek V3', provider: 'DeepSeek', badge: 'D', color: 'cyan', description: 'Deep reasoning & code' },
  { id: 'llama', name: 'Llama 3.3', provider: 'Meta', badge: '∞', color: 'purple', description: 'Open model for exploration' },
]

const suggestions = [
  { icon: '✦', title: 'Help me write', prompt: 'Help me write a clear, engaging introduction for my project.' },
  { icon: '⌘', title: 'Write some code', prompt: 'Help me build a simple responsive navigation bar in React.' },
  { icon: '◉', title: 'Explore an idea', prompt: 'Give me three creative ideas for a small weekend project.' },
  { icon: '↗', title: 'Summarize a topic', prompt: 'Explain how generative AI works in simple terms.' },
]

function makeReply(prompt: string, model: Model) {
  const cleanPrompt = prompt.trim()
  return `I’m Halls AI’s ${model.name} preview. I’ve got your message:\n\n“${cleanPrompt}”\n\nConnect a provider API key to enable live ${model.provider} responses. For now, you can explore the Halls AI interface and switch between models here.`
}

export default function Home() {
  const [selectedModel, setSelectedModel] = useState(models[0])
  const [modelMenuAnchor, setModelMenuAnchor] = useState<'selector' | 'composer' | null>(null)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [activeChat, setActiveChat] = useState('new')
  const [chats, setChats] = useState<string[]>(['Project brainstorm', 'Weekend meal ideas', 'Understanding TypeScript'])

  function startNewChat() {
    setActiveChat('new')
    setMessages([])
    setDraft('')
  }

  function submitMessage(event?: FormEvent) {
    event?.preventDefault()
    const text = draft.trim()
    if (!text) return

    setMessages((current) => [...current, { role: 'user', text }, { role: 'assistant', text: makeReply(text, selectedModel) }])
    setDraft('')
    if (activeChat === 'new') {
      setActiveChat(text)
      setChats((current) => [text.length > 28 ? `${text.slice(0, 28)}…` : text, ...current])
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
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Halls AI home">
          <span className="brand-mark">h</span>
          <span>halls<span className="brand-light">.ai</span></span>
        </a>

        <button className="new-chat-button" onClick={startNewChat}>
          <span className="plus-icon">＋</span> New chat <span className="shortcut">⌘ K</span>
        </button>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>
          <button className="nav-item active"><span className="nav-icon">◈</span> Chat</button>
          <button className="nav-item"><span className="nav-icon">▧</span> Library <span className="soon-tag">Soon</span></button>
        </div>

        <div className="sidebar-section recent-section">
          <p className="section-label">RECENT</p>
          {chats.map((chat, index) => (
            <button
              className={`history-item ${activeChat === chat ? 'history-active' : ''}`}
              key={`${chat}-${index}`}
              onClick={() => { setActiveChat(chat); setMessages([]) }}
              title={chat}
            >
              <span className="history-dot" />{chat}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✧</div>
            <div><strong>Make more with Halls</strong><span>Explore your AI workspace</span></div>
            <span className="upgrade-arrow">↗</span>
          </div>
          <button className="profile-button">
            <span className="avatar">H</span>
            <span className="profile-copy"><strong>Halls User</strong><small>Free plan</small></span>
            <span className="more-icon">···</span>
          </button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>Chat</strong></div>
          <div className="topbar-actions">
            <span className="status-pill"><span /> All systems normal</span>
            <button className="help-button" aria-label="Help">?</button>
          </div>
        </header>

        <div className={`chat-area ${messages.length ? 'chat-area-active' : ''}`}>
          {messages.length === 0 ? (
            <div className="welcome-content">
              <div className="welcome-kicker"><span className="sparkle">✳</span> YOUR AI WORKSPACE</div>
              <h1>One space.<br /><span>Every perspective.</span></h1>
              <p className="welcome-subtitle">A little help goes a long way. Pick a model and let&apos;s make something great.</p>

              <div className="model-selector-wrap">
                <button className="model-selector" onClick={() => setModelMenuAnchor((anchor) => anchor === 'selector' ? null : 'selector')} aria-expanded={modelMenuAnchor === 'selector'}>
                  <span className={`model-mark ${selectedModel.color}`}>{selectedModel.badge}</span>
                  <span className="selected-model-copy"><small>CHAT WITH</small><strong>{selectedModel.name}</strong></span>
                  <span className="selector-chevron">{modelMenuAnchor === 'selector' ? '⌃' : '⌄'}</span>
                </button>
                {modelMenuAnchor === 'selector' && (
                  <div className="model-menu">
                    <div className="menu-heading">CHOOSE A MODEL <span>6 available</span></div>
                    {models.map((model) => (
                      <button
                        key={model.id}
                        className={`model-option ${selectedModel.id === model.id ? 'model-option-selected' : ''}`}
                        onClick={() => { setSelectedModel(model); setModelMenuAnchor(null) }}
                      >
                        <span className={`model-mark ${model.color}`}>{model.badge}</span>
                        <span className="option-copy"><strong>{model.name}</strong><small>{model.provider} · {model.description}</small></span>
                        {selectedModel.id === model.id && <span className="checkmark">✓</span>}
                      </button>
                    ))}
                    <div className="menu-footnote">Provider connections can be configured in settings.</div>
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
                <span>{selectedModel.name}</span><span className="preview-label">PREVIEW</span>
              </div>
              {messages.map((message, index) => (
                <article className={`message ${message.role}`} key={`${index}-${message.role}`}>
                  {message.role === 'assistant' && <span className={`model-mark message-mark ${selectedModel.color}`}>{selectedModel.badge}</span>}
                  <div className="message-content">
                    {message.role === 'assistant' && <strong className="assistant-name">Halls AI <span>· {selectedModel.name}</span></strong>}
                    <p>{message.text}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="composer-wrap">
            <form className="composer" onSubmit={submitMessage}>
              <textarea
                aria-label="Message Halls AI"
                placeholder="Ask anything, or start with an idea..."
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onComposerKeyDown}
                rows={2}
              />
              <div className="composer-toolbar">
                <div className="composer-tools">
                  <button type="button" className="tool-button" title="Attach file">＋</button>
                  <span className="tool-divider" />
                  <button type="button" className="model-chip" onClick={() => setModelMenuAnchor((anchor) => anchor === 'composer' ? null : 'composer')}>
                    <span className={`tiny-model-dot ${selectedModel.color}`} />{selectedModel.name}<span className="tiny-chevron">⌄</span>
                  </button>
                  {modelMenuAnchor === 'composer' && (
                    <div className="model-menu composer-menu">
                      <div className="menu-heading">CHOOSE A MODEL <span>6 available</span></div>
                      {models.map((model) => (
                        <button key={model.id} className={`model-option ${selectedModel.id === model.id ? 'model-option-selected' : ''}`} onClick={() => { setSelectedModel(model); setModelMenuAnchor(null) }} type="button">
                          <span className={`model-mark ${model.color}`}>{model.badge}</span>
                          <span className="option-copy"><strong>{model.name}</strong><small>{model.provider} · {model.description}</small></span>
                          {selectedModel.id === model.id && <span className="checkmark">✓</span>}
                        </button>
                      ))}
                      <div className="menu-footnote">Provider connections can be configured in settings.</div>
                    </div>
                  )}
                  <button type="button" className="tool-button" title="Voice input">⌁</button>
                </div>
                <div className="send-area">
                  <span className="enter-hint">↵ to send</span>
                  <button type="submit" className="send-button" disabled={!draft.trim()} aria-label="Send message">↑</button>
                </div>
              </div>
            </form>
            <p className="disclaimer">Halls AI can make mistakes. Check important information. <span>·</span> Enter to send, Shift + Enter for a new line</p>
          </div>
        </div>
      </section>
    </main>
  )
}
