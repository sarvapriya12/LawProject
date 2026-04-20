'use client'

import { useEffect, useRef, useState } from 'react'
import Navbar from '@/components/layout/Navbar'

const QUICK = [
  'What is anticipatory bail?',
  'How can I file a consumer complaint?',
  'What are tenant rights in India?',
  'How do I start a legal notice?',
]

export default function LawAssistantPage() {
  const [msgs, setMsgs] = useState([
    { role: 'assistant', content: 'Welcome to UniLaw Assistant. Ask your legal question and I will guide you with concise next steps.' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, loading])

  const send = async (text) => {
    const message = text || input.trim()
    if (!message || loading) return

    setInput('')
    const next = [...msgs, { role: 'user', content: message }]
    setMsgs(next)
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.content })) }),
      })

      const data = await res.json()
      setMsgs((prev) => [...prev, { role: 'assistant', content: data.reply || data.error || 'Sorry, something went wrong.' }])
    } catch {
      setMsgs((prev) => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />

      <main className="max-w-[1200px] mx-auto p-4 md:p-6">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden min-h-[calc(100vh-130px)] flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between" style={{ background: 'linear-gradient(135deg,#1a1252,#2d1f9e)' }}>
            <div>
              <h1 className="text-white text-lg font-black tracking-tight">Law Assistant</h1>
              <p className="text-white/70 text-xs">Full screen legal help with better reading space</p>
            </div>
            <button
              onClick={() => setMsgs([{ role: 'assistant', content: 'Chat reset. Ask your next legal question.' }])}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              Reset Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3" style={{ background: '#f4f5f9' }}>
            {msgs.map((m, i) => (
              <div key={`${m.role}-${i}`} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-[#1a1252] flex-shrink-0 flex items-center justify-center mr-2 mt-0.5">
                    <span className="material-symbols-outlined text-white" style={{ fontSize: '16px' }}>balance</span>
                  </div>
                )}

                <div className={`max-w-[85%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#1a1252] text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="w-8 h-8 rounded-full bg-[#1a1252] flex-shrink-0 flex items-center justify-center mr-2 mt-0.5">
                  <span className="material-symbols-outlined text-white" style={{ fontSize: '16px' }}>balance</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl rounded-bl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center h-4">
                    {[0, 1, 2].map((dot) => (
                      <div key={dot} className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${dot * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {msgs.length <= 1 && (
            <div className="px-4 md:px-6 py-3 border-t border-slate-100 bg-white flex flex-wrap gap-2">
              {QUICK.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs px-3 py-1.5 rounded-full border border-[#1a1252]/20 text-[#1a1252] font-medium hover:bg-[#1a1252] hover:text-white transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="px-4 md:px-6 py-4 border-t border-slate-100 bg-white">
            <div className="flex gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 focus-within:border-[#1a1252] focus-within:shadow-sm transition-all">
              <input
                className="flex-1 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
                placeholder="Ask your legal question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || loading}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-40"
                style={{ background: '#1a1252' }}
              >
                <span className="material-symbols-outlined text-white" style={{ fontSize: '16px' }}>send</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-2">For serious legal matters, consult a qualified lawyer.</p>
          </div>
        </div>
      </main>
    </div>
  )
}
