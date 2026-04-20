'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const QUICK = [
  'What is bail?',
  'Tenant rights in India',
  'How to file FIR?',
  'Consumer complaint process',
]

export default function FloatingChat() {
  const pathname = usePathname()
  const [open, setOpen]     = useState(false)
  const [msgs, setMsgs]     = useState([
    { role: 'assistant', content: 'Hi! I\'m UniLaw AI 👋 Ask me anything about Indian law or how to use this platform.' }
  ])
  const [input, setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, open])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const next = [...msgs, { role: 'user', content: msg }]
    setMsgs(next)
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: next.map(m => ({ role: m.role, content: m.content })) }),
      })
      const data = await res.json()
      setMsgs(prev => [...prev, { role: 'assistant', content: data.reply || data.error || 'Sorry, something went wrong.' }])
    } catch {
      setMsgs(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  if (pathname === '/law-assistant') {
    return null
  }

  return (
    <div className="fixed bottom-6 right-6 z-[9999]" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Chat Window */}
      {open && (
        <div className="chat-window-animate mb-4 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-[#1a1252]/15 flex flex-col overflow-hidden"
          style={{ height: '480px', boxShadow: '0 20px 60px rgba(26,18,82,0.2)' }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3" style={{ background: 'linear-gradient(135deg,#1a1252,#2d1f9e)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-base">balance</span>
              </div>
              <div>
                <p className="text-white text-sm font-bold leading-none">UniLaw AI</p>
                <p className="text-white/60 text-[10px] mt-0.5">Legal Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Link href="/law-assistant" className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors" title="Open full screen">
                <span className="material-symbols-outlined text-white text-base">open_in_full</span>
              </Link>
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <span className="material-symbols-outlined text-white text-base">close</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2" style={{ background: '#f4f5f9' }}>
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-[#1a1252] flex-shrink-0 flex items-center justify-center mr-1.5 mt-0.5">
                    <span className="material-symbols-outlined text-white" style={{ fontSize: '12px' }}>balance</span>
                  </div>
                )}
                <div className={`max-w-[78%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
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
                <div className="w-6 h-6 rounded-full bg-[#1a1252] flex-shrink-0 flex items-center justify-center mr-1.5 mt-0.5">
                  <span className="material-symbols-outlined text-white" style={{ fontSize: '12px' }}>balance</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl rounded-bl-sm px-3 py-2 shadow-sm">
                  <div className="flex gap-1 items-center h-4">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          {msgs.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK.map(q => (
                <button key={q} onClick={() => send(q)}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-[#1a1252]/20 text-[#1a1252] font-medium hover:bg-[#1a1252] hover:text-white transition-all">
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 pb-3 pt-1">
            <div className="flex gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 focus-within:border-[#1a1252] focus-within:shadow-sm transition-all">
              <input
                className="flex-1 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
                placeholder="Ask a legal question..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              />
              <button onClick={() => send()}
                disabled={!input.trim() || loading}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all disabled:opacity-40"
                style={{ background: '#1a1252' }}>
                <span className="material-symbols-outlined text-white" style={{ fontSize: '14px' }}>send</span>
              </button>
            </div>
            <p className="text-[9px] text-slate-400 text-center mt-1.5">For serious matters, consult a qualified lawyer.</p>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setOpen(o => !o)}
        className="pulse-ring w-14 h-14 rounded-full text-white flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95"
        style={{ background: 'linear-gradient(135deg,#1a1252,#2d1f9e)', boxShadow: '0 8px 32px rgba(26,18,82,0.4)' }}
        title="Chat with UniLaw AI"
      >
        <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>
          {open ? 'close' : 'smart_toy'}
        </span>
      </button>
    </div>
  )
}
