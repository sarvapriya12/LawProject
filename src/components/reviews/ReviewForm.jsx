'use client'

import { useState } from 'react'
import { useReviews } from '@/hooks/useReviews'

export default function ReviewForm({ lawyerId, onSuccess }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const { submitReview, submitting, error } = useReviews(lawyerId)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) return
    const ok = await submitReview({ rating, comment })
    if (ok) { setRating(0); setComment(''); onSuccess?.() }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label className="text-slate-700 text-sm font-medium">Your Rating</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(star => (
            <button key={star} type="button" onClick={() => setRating(star)}
              className="text-3xl transition-transform hover:scale-110 focus:outline-none"
              style={{ color: star <= rating ? '#C9A84C' : '#D1D5DB' }}>
              ★
            </button>
          ))}
        </div>
        {rating > 0 && (
          <p className="text-xs text-slate-500 font-medium">
            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-slate-700 text-sm font-medium">Comment <span className="text-slate-400 font-normal">(optional)</span></label>
        <textarea rows={3} value={comment} onChange={e => setComment(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition resize-none"
          placeholder="Share your experience with this lawyer..." />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={submitting || rating === 0}
        className="w-full py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20 disabled:opacity-40 flex items-center justify-center gap-2">
        {submitting ? 'Submitting...' : (
          <>
            <span className="material-symbols-outlined text-sm">star</span>
            Submit Review
          </>
        )}
      </button>
    </form>
  )
}
