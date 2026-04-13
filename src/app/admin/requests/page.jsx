'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { REQUEST_STATUS } from '@/lib/constants'

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   bg: '#fff7ed', text: '#c2410c', dot: '#fb923c' },
  accepted:  { label: 'Accepted',  bg: '#eff6ff', text: '#1d4ed8', dot: '#3b82f6' },
  rejected:  { label: 'Rejected',  bg: '#fef2f2', text: '#b91c1c', dot: '#f87171' },
  completed: { label: 'Completed', bg: '#f0fdf4', text: '#166534', dot: '#4ade80' },
}

function AdminRequestsPageContent() {
  const supabase = createClient()
  const searchParams = useSearchParams()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all')
  const [search, setSearch] = useState('')
  const [updating, setUpdating] = useState(null)
  const [toast, setToast] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('requests')
      .select(`
        id, subject, description, status, created_at,
        user:profiles!requests_user_id_fkey(id, full_name),
        lawyer:profiles!requests_lawyer_id_fkey(id, full_name)
      `)
      .order('created_at', { ascending: false })
    setRequests(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function updateStatus(requestId, newStatus) {
    setUpdating(requestId)
    const { error } = await supabase
      .from('requests')
      .update({ status: newStatus })
      .eq('id', requestId)

    if (error) {
      showToast('Failed to update status.', 'error')
    } else {
      showToast(`Status updated to "${newStatus}"`)
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: newStatus } : r))
    }
    setUpdating(null)
  }

  const filtered = requests.filter(r => {
    const matchFilter = filter === 'all' || r.status === filter
    const matchSearch = !search ||
      r.subject?.toLowerCase().includes(search.toLowerCase()) ||
      r.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.lawyer?.full_name?.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'accepted', label: 'Active' },
    { key: 'completed', label: 'Completed' },
    { key: 'rejected', label: 'Rejected' },
  ]

  return (
    <div className="flex flex-col gap-6">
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
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Requests</h1>
          <p className="text-slate-500 mt-1 font-medium">All legal requests across the platform</p>
        </div>
        <div className="flex gap-3">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div key={key} className="bg-white border border-slate-100 rounded-xl px-3 py-2 text-center">
              <p className="text-xl font-black" style={{ color: cfg.text }}>
                {requests.filter(r => r.status === key).length}
              </p>
              <p className="text-xs font-semibold text-slate-400">{cfg.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex bg-white rounded-xl border border-slate-200 p-1 gap-1">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setFilter(t.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${filter === t.key ? 'bg-[#221a7f] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 flex-1 max-w-xs">
          <span className="material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>search</span>
          <input
            type="text"
            placeholder="Search subject, user or lawyer..."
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
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-3">description</span>
            <p className="font-bold text-slate-600">No requests found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="text-left">Subject</th>
                  <th className="text-left">Client</th>
                  <th className="text-left">Lawyer</th>
                  <th className="text-left">Date</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Override</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(req => {
                  const cfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.pending
                  const isUpdating = updating === req.id
                  const isExpanded = expanded === req.id
                  return (
                    <>
                      <tr key={req.id} className="cursor-pointer" onClick={() => setExpanded(isExpanded ? null : req.id)}>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-slate-300" style={{ fontSize: '16px' }}>
                              {isExpanded ? 'expand_less' : 'expand_more'}
                            </span>
                            <span className="font-semibold text-slate-900 text-sm truncate max-w-[200px]">{req.subject}</span>
                          </div>
                        </td>
                        <td className="text-slate-600 text-sm">{req.user?.full_name || '—'}</td>
                        <td className="text-slate-600 text-sm">{req.lawyer?.full_name || '—'}</td>
                        <td className="text-slate-500 text-xs">
                          {new Date(req.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td>
                          <span className="flex items-center gap-1.5 text-xs font-bold w-fit px-2.5 py-1 rounded-full" style={{ background: cfg.bg, color: cfg.text }}>
                            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cfg.dot }} />
                            {cfg.label}
                          </span>
                        </td>
                        <td onClick={e => e.stopPropagation()}>
                          <select
                            disabled={isUpdating}
                            value={req.status}
                            onChange={e => updateStatus(req.id, e.target.value)}
                            className="text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 outline-none cursor-pointer disabled:opacity-50"
                          >
                            {Object.keys(STATUS_CONFIG).map(s => (
                              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${req.id}-expanded`}>
                          <td colSpan={6} style={{ background: '#faf9fe', padding: '16px 24px' }}>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              <span className="font-bold text-slate-800">Description: </span>
                              {req.description || 'No description provided.'}
                            </p>
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 text-right font-medium">
        Showing {filtered.length} of {requests.length} requests
      </p>
    </div>
  )
}

export default function AdminRequestsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading requests...</div>}>
      <AdminRequestsPageContent />
    </Suspense>
  )
}
