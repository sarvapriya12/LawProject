'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

function StatCard({ label, value, icon, color, href }) {
  return (
    <Link href={href} className="block bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: color + '18' }}>
          <span className="material-symbols-outlined" style={{ color, fontSize: '22px' }}>{icon}</span>
        </div>
        <span className="material-symbols-outlined text-slate-300 group-hover:text-slate-400 transition-colors" style={{ fontSize: '18px' }}>arrow_forward</span>
      </div>
      <p className="text-3xl font-black text-slate-900 mb-1">
        {value === null ? <span className="inline-block w-12 h-8 bg-slate-100 rounded animate-pulse" /> : value}
      </p>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
    </Link>
  )
}

export default function AdminDashboard() {
  const supabase = createClient()
  const [stats, setStats] = useState({ users: null, lawyers: null, requests: null, reviews: null, pendingLawyers: null, pendingRequests: null })
  const [recentRequests, setRecentRequests] = useState([])
  const [recentLawyers, setRecentLawyers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [
        { count: users },
        { count: lawyers },
        { count: requests },
        { count: reviews },
        { count: pendingLawyers },
        { count: pendingRequests },
        { data: recentReqs },
        { data: newLawyers },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'user'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'lawyer'),
        supabase.from('requests').select('*', { count: 'exact', head: true }),
        supabase.from('reviews').select('*', { count: 'exact', head: true }),
        supabase.from('lawyer_details').select('*', { count: 'exact', head: true }).eq('verified', false),
        supabase.from('requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('requests')
          .select('id, subject, status, created_at, profiles!requests_user_id_fkey(full_name)')
          .order('created_at', { ascending: false }).limit(5),
        supabase.from('profiles')
          .select('id, full_name, created_at, lawyer_details(verified, location, experience)')
          .eq('role', 'lawyer')
          .order('created_at', { ascending: false }).limit(5),
      ])

      setStats({ users, lawyers, requests, reviews, pendingLawyers, pendingRequests })
      setRecentRequests(recentReqs || [])
      setRecentLawyers(newLawyers || [])
      setLoading(false)
    }
    load()
  }, [])

  const statusColors = {
    pending: { bg: '#fff7ed', text: '#c2410c', dot: '#fb923c' },
    accepted: { bg: '#eff6ff', text: '#1d4ed8', dot: '#3b82f6' },
    rejected: { bg: '#fef2f2', text: '#b91c1c', dot: '#f87171' },
    completed: { bg: '#f0fdf4', text: '#166534', dot: '#4ade80' },
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1 font-medium">UniLaw platform overview and management</p>
      </div>

      {/* Alert banners */}
      {(stats.pendingLawyers > 0 || stats.pendingRequests > 0) && (
        <div className="flex flex-col gap-3">
          {stats.pendingLawyers > 0 && (
            <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-amber-500">warning</span>
                <span className="text-sm font-semibold text-amber-800">
                  {stats.pendingLawyers} lawyer{stats.pendingLawyers > 1 ? 's' : ''} awaiting verification
                </span>
              </div>
              <Link href="/admin/lawyers?filter=unverified" className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1">
                Review <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>arrow_forward</span>
              </Link>
            </div>
          )}
          {stats.pendingRequests > 0 && (
            <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-blue-500">inbox</span>
                <span className="text-sm font-semibold text-blue-800">
                  {stats.pendingRequests} pending legal request{stats.pendingRequests > 1 ? 's' : ''}
                </span>
              </div>
              <Link href="/admin/requests?filter=pending" className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1">
                View <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>arrow_forward</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats.users} icon="group" color="#221a7f" href="/admin/users" />
        <StatCard label="Total Lawyers" value={stats.lawyers} icon="gavel" color="#d4a017" href="/admin/lawyers" />
        <StatCard label="Total Requests" value={stats.requests} icon="description" color="#0891b2" href="/admin/requests" />
        <StatCard label="Total Reviews" value={stats.reviews} icon="star" color="#16a34a" href="/admin/reviews" />
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent requests */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Recent Requests</h2>
            <Link href="/admin/requests" className="text-xs font-bold text-[#221a7f] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : recentRequests.length === 0 ? (
            <p className="p-6 text-slate-400 text-sm text-center">No requests yet</p>
          ) : (
            <div className="divide-y divide-slate-50">
              {recentRequests.map(r => {
                const s = statusColors[r.status] || statusColors.pending
                return (
                  <div key={r.id} className="flex items-center gap-3 px-6 py-3">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.dot }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{r.subject}</p>
                      <p className="text-xs text-slate-400">{r.profiles?.full_name || 'Unknown'}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.text }}>
                      {r.status}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* New lawyers */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">New Lawyers</h2>
            <Link href="/admin/lawyers" className="text-xs font-bold text-[#221a7f] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : recentLawyers.length === 0 ? (
            <p className="p-6 text-slate-400 text-sm text-center">No lawyers yet</p>
          ) : (
            <div className="divide-y divide-slate-50">
              {recentLawyers.map(l => {
                const verified = l.lawyer_details?.[0]?.verified
                return (
                  <div key={l.id} className="flex items-center gap-3 px-6 py-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#221a7f15' }}>
                      <span className="material-symbols-outlined text-[#221a7f]" style={{ fontSize: '16px' }}>person</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{l.full_name}</p>
                      <p className="text-xs text-slate-400">{l.lawyer_details?.[0]?.location || 'Location N/A'}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${verified ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                      {verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
