'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

function StarDisplay({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className="material-symbols-outlined"
          style={{
            fontSize: '16px',
            color: i <= rating ? '#f59e0b' : '#e2e8f0',
            fontVariationSettings: i <= rating ? "'FILL' 1" : "'FILL' 0"
          }}
        >
          star
        </span>
      ))}
    </div>
  )
}

export default function AdminReviewsPage() {
  const supabase = createClient()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [deleting, setDeleting] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('reviews')
      .select(`
        id, rating, comment, created_at,
        user:profiles!reviews_user_id_fkey(id, full_name),
        lawyer:profiles!reviews_lawyer_id_fkey(id, full_name)
      `)
      .order('created_at', { ascending: false })
    setReviews(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function deleteReview(reviewId) {
    setDeleting(reviewId)
    const { error } = await supabase.from('reviews').delete().eq('id', reviewId)
    if (error) {
      showToast('Failed to delete review.', 'error')
    } else {
      showToast('Review deleted.')
      setReviews(prev => prev.filter(r => r.id !== reviewId))
    }
    setDeleting(null)
    setConfirmDelete(null)
  }

  const filtered = reviews.filter(r => {
    const matchRating = ratingFilter === 'all' || r.rating === parseInt(ratingFilter)
    const matchSearch = !search ||
      r.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.lawyer?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.comment?.toLowerCase().includes(search.toLowerCase())
    return matchRating && matchSearch
  })

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—'

  return (
    <div className="flex flex-col gap-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold ${toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            {toast.type === 'success' ? 'check_circle' : 'error'}
          </span>
          {toast.msg}
        </div>
      )}

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-40 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-red-600">delete</span>
            </div>
            <h3 className="text-lg font-black text-slate-900 text-center mb-2">Delete Review?</h3>
            <p className="text-sm text-slate-500 text-center mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteReview(confirmDelete)}
                disabled={deleting === confirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50"
              >
                {deleting === confirmDelete ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Reviews</h1>
          <p className="text-slate-500 mt-1 font-medium">All lawyer reviews submitted by clients</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-black text-amber-500">{avgRating}</p>
            <p className="text-xs font-semibold text-slate-400">Avg rating</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-black text-[#221a7f]">{reviews.length}</p>
            <p className="text-xs font-semibold text-slate-400">Total reviews</p>
          </div>
        </div>
      </div>

      {/* Rating breakdown */}
      {!loading && reviews.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Rating Breakdown</p>
          <div className="flex flex-col gap-2">
            {[5, 4, 3, 2, 1].map(star => {
              const count = reviews.filter(r => r.rating === star).length
              const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0
              return (
                <div key={star} className="flex items-center gap-3">
                  <button
                    onClick={() => setRatingFilter(ratingFilter === String(star) ? 'all' : String(star))}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 w-12 hover:text-amber-500 transition-colors"
                  >
                    {star} <span className="material-symbols-outlined text-amber-400" style={{ fontSize: '12px', fontVariationSettings: "'FILL' 1" }}>star</span>
                  </button>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: '#f59e0b' }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 w-8 text-right">{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 flex-1 max-w-xs">
          <span className="material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>search</span>
          <input
            type="text"
            placeholder="Search reviews..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm outline-none text-slate-700 placeholder-slate-400"
          />
        </div>
        {ratingFilter !== 'all' && (
          <button onClick={() => setRatingFilter('all')} className="flex items-center gap-1.5 px-3 py-2 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-200">
            {ratingFilter} ★ filter <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>close</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex flex-col gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-3">star</span>
            <p className="font-bold text-slate-600">No reviews found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="text-left">Client</th>
                  <th className="text-left">Lawyer</th>
                  <th className="text-left">Rating</th>
                  <th className="text-left">Comment</th>
                  <th className="text-left">Date</th>
                  <th className="text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(review => (
                  <tr key={review.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#221a7f10' }}>
                          <span className="material-symbols-outlined text-[#221a7f]" style={{ fontSize: '14px' }}>person</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-800">{review.user?.full_name || '—'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#d4a01710' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#d4a017' }}>gavel</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-800">{review.lawyer?.full_name || '—'}</span>
                      </div>
                    </td>
                    <td><StarDisplay rating={review.rating} /></td>
                    <td>
                      <p className="text-sm text-slate-600 max-w-[200px] truncate">
                        {review.comment || <span className="text-slate-300 italic">No comment</span>}
                      </p>
                    </td>
                    <td className="text-slate-500 text-xs">
                      {new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <button
                        onClick={() => setConfirmDelete(review.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                        style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>delete</span>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 text-right font-medium">
        Showing {filtered.length} of {reviews.length} reviews
      </p>
    </div>
  )
}
