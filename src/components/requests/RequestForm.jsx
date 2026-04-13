'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthContext'

export default function RequestForm({ lawyerId, onSuccess }) {
  const { user } = useAuth()
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const inputClass = "w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition"

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase.from('requests').insert({
      user_id: user.id, lawyer_id: lawyerId,
      subject, description, status: 'pending',
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-slate-700 text-sm font-medium">Subject</label>
        <input required value={subject} onChange={e => setSubject(e.target.value)}
          className={inputClass} placeholder="e.g. Property dispute, Consumer case..." />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-slate-700 text-sm font-medium">Description</label>
        <textarea required rows={4} value={description} onChange={e => setDescription(e.target.value)}
          className={`${inputClass} resize-none h-auto`}
          placeholder="Briefly describe your legal issue..." />
      </div>
      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">error</span>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
      <button type="submit" disabled={loading}
        className="w-full py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20 flex items-center justify-center gap-2">
        {loading ? 'Sending...' : (
          <>
            <span className="material-symbols-outlined text-sm">send</span>
            Send Request
          </>
        )}
      </button>
    </form>
  )
}
