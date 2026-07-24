import { useState, useEffect, useRef } from 'react'
import { api } from '../api'
import { useT } from '../i18n'
import Icon from './Icons'

export default function ChatBot() {
  const { t, lang } = useT()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState(null) // 'claude' | 'rules'
  const bottomRef = useRef(null)

  useEffect(() => {
    api.get('/api/ai/status').then((d) => setMode(d.ai)).catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  const send = async (e) => {
    e.preventDefault()
    const msg = text.trim()
    if (!msg || busy) return
    // История передаётся модели, чтобы диалог был связным.
    const history = messages.map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }))
    setMessages((m) => [...m, { role: 'user', text: msg }])
    setText('')
    setBusy(true)
    try {
      const { reply } = await api.post('/api/ai/chat', { message: msg, lang, history })
      setMessages((m) => [...m, { role: 'bot', text: reply }])
    } catch {
      setMessages((m) => [...m, { role: 'bot', text: '…' }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="print:hidden fixed bottom-5 right-5 z-30 w-14 h-14 rounded-full bg-brand-600 text-white grid place-items-center shadow-lg hover:bg-brand-700"
        aria-label="AI"
      >
        {open ? <span className="text-2xl leading-none">×</span> : <Icon name="bot" size={26} />}
      </button>

      {open && (
        <div className="print:hidden fixed bottom-24 right-5 z-30 w-80 max-w-[calc(100vw-2.5rem)] bg-white rounded-2xl shadow-2xl border border-brand-100 flex flex-col overflow-hidden">
          <div className="bg-brand-600 text-white px-4 py-3 font-medium text-sm flex items-center gap-2">
            <Icon name="bot" size={16} />
            <span className="flex-1">{t('chat.title')}</span>
            {mode === 'claude' && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20 font-semibold tracking-wide">AI</span>
            )}
          </div>
          <div className="flex-1 h-72 overflow-y-auto p-3 space-y-2 bg-brand-50/40">
            {messages.length === 0 && (
              <div className="flex flex-col items-center text-brand-300 mt-6 gap-2">
                <Icon name="bot" size={32} />
                <p className="text-xs text-brand-400 text-center px-4">{t('chat.ph')}</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <span className={`inline-block px-3 py-2 rounded-2xl text-sm max-w-[85%] ${
                  m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-white border border-brand-100 text-brand-800'
                }`}>
                  {m.text}
                </span>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <span className="inline-flex gap-1 px-3 py-2.5 rounded-2xl bg-white border border-brand-100">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-brand-300 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={send} className="p-2 border-t border-brand-100 flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('chat.ph')}
              className="flex-1 px-3 py-2 rounded-lg border border-brand-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            <button disabled={busy} className="px-3 py-2 rounded-lg bg-brand-600 text-white text-sm disabled:opacity-50">
              →
            </button>
          </form>
        </div>
      )}
    </>
  )
}
