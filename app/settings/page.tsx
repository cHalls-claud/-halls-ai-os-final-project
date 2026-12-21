'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'

const settingsStorageKey = 'halls-ai-settings'

type Settings = {
  apiKey: string
  accessCode: string
  systemPrompt: string
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({ apiKey: '', accessCode: '', systemPrompt: '' })
  const [loaded, setLoaded] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(settingsStorageKey)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        // Settings exist only in the browser, so restore them after hydration.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSettings({
          apiKey: parsed.apiKey ?? '',
          accessCode: parsed.accessCode ?? '',
          systemPrompt: parsed.systemPrompt ?? '',
        })
      }
    } catch {
      localStorage.removeItem(settingsStorageKey)
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) localStorage.setItem(settingsStorageKey, JSON.stringify(settings))
  }, [loaded, settings])

  function updateSetting(field: keyof Settings, value: string) {
    setSettings((current) => ({ ...current, [field]: value }))
    setTestResult(null)
  }

  async function testConnection(event: FormEvent) {
    event.preventDefault()
    setTesting(true)
    setTestResult(null)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...settings, action: 'test', model: 'gemini-2.0-flash' }),
      })
      const result = await response.json() as { text?: string; error?: string }
      if (!response.ok) throw new Error(result.error || 'Test koneksi gagal.')
      setTestResult({ ok: true, message: `Koneksi berhasil. Gemini menjawab: “${result.text}”` })
    } catch (error) {
      setTestResult({
        ok: false,
        message: error instanceof Error ? error.message : 'Terjadi kesalahan saat menguji koneksi.',
      })
    } finally {
      setTesting(false)
    }
  }

  return (
    <main className="settings-page">
      <header className="settings-header">
        <Link href="/" className="settings-back">← Kembali ke chat</Link>
        <span className="brand"><span className="brand-mark">h</span><span>halls<span className="brand-light">.ai</span></span></span>
      </header>
      <section className="settings-card">
        <p className="welcome-kicker"><span className="sparkle">✳</span> PREFERENSI APLIKASI</p>
        <h1>Settings</h1>
        <p className="settings-description">Atur koneksi Google Gemini. Nilai ini disimpan di browser ini dan tidak dimasukkan ke URL.</p>
        <form onSubmit={testConnection}>
          <label className="settings-field">
            <span>GOOGLE_GENERATIVE_AI_API_KEY</span>
            <input
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="Masukkan API key Google AI Studio"
              value={settings.apiKey}
              onChange={(event) => updateSetting('apiKey', event.target.value)}
            />
            <small>Key ini disimpan di localStorage browser. Environment server dapat digunakan sebagai alternatif.</small>
          </label>
          <label className="settings-field">
            <span>ACCESS_CODE</span>
            <input
              type="password"
              autoComplete="off"
              placeholder="Kode akses (jika diperlukan)"
              value={settings.accessCode}
              onChange={(event) => updateSetting('accessCode', event.target.value)}
            />
            <small>Jika ACCESS_CODE dikonfigurasi di Vercel, nilainya harus cocok.</small>
          </label>
          <label className="settings-field">
            <span>SYSTEM PROMPT</span>
            <textarea
              rows={5}
              placeholder="Opsional: instruksi khusus untuk Gemini"
              value={settings.systemPrompt}
              onChange={(event) => updateSetting('systemPrompt', event.target.value)}
            />
          </label>
          <button className="test-connection-button" type="submit" disabled={testing}>
            {testing ? 'Menguji koneksi…' : 'Test Connection'}
          </button>
          {testResult && (
            <p className={`test-result ${testResult.ok ? 'test-success' : 'test-failure'}`} role="status">
              {testResult.message}
            </p>
          )}
        </form>
      </section>
    </main>
  )
}
