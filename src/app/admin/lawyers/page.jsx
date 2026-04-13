'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function AdminLawyersPageContent() {
  const supabase = createClient()
  const searchParams = useSearchParams()
  const [lawyers, setLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all')
  const [search, setSearch] = useState('')
  const [updating, setUpdating] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('profiles')
      .select(`
        id, full_name, created_at,
        lawyer_details(verified, experience, minimum_fee, location, description, rating, total_reviews, certificate_url)
      `)
      .eq('role', 'lawyer')
      .order('created_at', { ascending: false })
    setLawyers(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function toggleVerify(lawyerId, currentVerified) {
    setUpdating(lawyerId)
    const { error } = await supabase
      .from('lawyer_details')
      .update({ verified: !currentVerified })
      .eq('id', lawyerId)

    if (error) {
      showToast('Failed to update verification status.', 'error')
    } else {
      showToast(currentVerified ? 'Lawyer unverified.' : 'Lawyer verified successfully!', 'success')
      setLawyers(prev => prev.map(l => {
        if (l.id === lawyerId) {
          const existingDetails = Array.isArray(l.lawyer_details) ? l.lawyer_details[0] : null
          return {
            ...l,
            lawyer_details: [{
              ...(existingDetails || {}),
              verified: !currentVerified,
            }],
          }
        }
        return l
      }))
    }
    setUpdating(null)
  }

  const filtered = lawyers.filter(l => {
    const details = l.lawyer_details?.[0]
    const matchFilter = filter === 'all' ? true : filter === 'verified' ? details?.verified : !details?.verified
    const matchSearch = !search || l.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      details?.location?.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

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

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Lawyers</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage and verify lawyer profiles</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-center">
          <p className="text-2xl font-black text-[#221a7f]">{lawyers.filter(l => !l.lawyer_details?.[0]?.verified).length}</p>
          <p className="text-xs font-semibold text-slate-500">Awaiting verification</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex bg-white rounded-xl border border-slate-200 p-1 gap-1">
          {[
            { key: 'all', label: 'All' },
            { key: 'unverified', label: 'Unverified' },
            { key: 'verified', label: 'Verified' },
          ].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filter === f.key ? 'bg-[#221a7f] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 flex-1 max-w-xs">
          <span className="material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>search</span>
          <input
            type="text"
            placeholder="Search by name or city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm outline-none text-slate-700 placeholder-slate-400"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex flex-col gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-3">gavel</span>
            <p className="font-bold text-slate-600">No lawyers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="text-left">Lawyer</th>
                  <th className="text-left">Location</th>
                  <th className="text-left">Experience</th>
                  <th className="text-left">Min Fee</th>
                  <th className="text-left">Rating</th>
                  <th className="text-left">Joined</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(lawyer => {
                  const d = lawyer.lawyer_details?.[0]
                  const isUpdating = updating === lawyer.id
                  return (
                    <tr key={lawyer.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#221a7f15' }}>
                            <span className="material-symbols-outlined text-[#221a7f]" style={{ fontSize: '18px' }}>person</span>
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{lawyer.full_name}</p>
                            <p className="text-xs text-slate-400 truncate max-w-[140px]">{lawyer.id.slice(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-slate-600">{d?.location || '—'}</td>
                      <td className="text-slate-600">{d?.experience ? `${d.experience} yr${d.experience !== 1 ? 's' : ''}` : '—'}</td>
                      <td className="text-slate-600">{d?.minimum_fee ? `₹${Number(d.minimum_fee).toLocaleString('en-IN')}` : '—'}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-amber-400" style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>star</span>
                          <span className="text-sm font-semibold text-slate-700">{d?.rating ? Number(d.rating).toFixed(1) : '—'}</span>
                          {d?.total_reviews > 0 && <span className="text-xs text-slate-400">({d.total_reviews})</span>}
                        </div>
                      </td>
                      <td className="text-slate-500 text-xs">
                        {new Date(lawyer.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${d?.verified ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                          {d?.verified ? '✓ Verified' : '⏳ Pending'}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleVerify(lawyer.id, d?.verified)}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                          style={d?.verified
                            ? { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }
                            : { background: '#221a7f', color: 'white' }
                          }
                        >
                          {isUpdating ? (
                            <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                              {d?.verified ? 'cancel' : 'verified'}
                            </span>
                          )}
                          {d?.verified ? 'Unverify' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 text-right font-medium">
        Showing {filtered.length} of {lawyers.length} lawyers
      </p>
    </div>
  )
}

export default function AdminLawyersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading lawyers...</div>}>
      <AdminLawyersPageContent />
    </Suspense>
  )
}
