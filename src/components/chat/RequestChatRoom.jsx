'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRequestChat } from '@/hooks/useRequestChat'

export default function RequestChatRoom({ requestId, backHref }) {
  const { user, request, messages, loading, sending, error, sendMessage } = useRequestChat(requestId)
  const [draft, setDraft] = useState('')
  const feedRef = useRef(null)

  const canChat = useMemo(() => {
    if (!request) return false
    return request.status === 'accepted' || request.status === 'completed'
  }, [request])

  useEffect(() => {
    if (!feedRef.current) return
    feedRef.current.scrollTop = feedRef.current.scrollHeight
  }, [messages])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!canChat || !draft.trim()) return
    await sendMessage(draft)
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-5" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Case Chat</h1>
          <p className="text-sm text-slate-500 mt-1">{request?.subject || 'Loading case details...'}</p>
        </div>
        <Link href={backHref} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
          Back to Requests
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Live chat (WebSocket)
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading chat...</div>
        ) : (
          <>
            <div ref={feedRef} className="h-[420px] overflow-y-auto p-4 space-y-3 bg-slate-50">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  No messages yet. Start the conversation.
                </div>
              ) : messages.map(msg => {
                const mine = msg.sender_id === user?.id
                return (
                  <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl shadow-sm ${mine ? 'bg-[#221a7f] text-white rounded-br-md' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'}`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                      <p className={`text-[10px] mt-1 ${mine ? 'text-white/70' : 'text-slate-400'}`}>
                        {new Date(msg.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <form onSubmit={onSubmit} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={!canChat || sending}
                placeholder={canChat ? 'Type your message...' : 'Chat is available after request is accepted.'}
                className="flex-1 h-11 px-4 rounded-xl border border-slate-300 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-[#221a7f]"
              />
              <button
                type="submit"
                disabled={!canChat || sending || !draft.trim()}
                className="h-11 px-5 rounded-xl bg-[#221a7f] text-white text-sm font-bold disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Send'}
              </button>
            </form>
          </>
        )}
      </div>

      {!canChat && request && (
        <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          Chat is locked until the request is accepted by the lawyer.
        </div>
      )}

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {error}
        </div>
      )}
    </div>
  )
}
