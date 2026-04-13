'use client'

import { useRequests } from '@/hooks/useRequests'
import { ROLES, REQUEST_STATUS } from '@/lib/constants'
import { useState } from 'react'
import Link from 'next/link'

const statusConfig = {
  [REQUEST_STATUS.PENDING]: { label: 'Pending', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-400' },
  [REQUEST_STATUS.ACCEPTED]: { label: 'Accepted', color: 'bg-blue-100 text-[#221a7f]', dot: 'bg-[#221a7f]' },
  [REQUEST_STATUS.REJECTED]: { label: 'Rejected', color: 'bg-red-100 text-red-700', dot: 'bg-red-400' },
  [REQUEST_STATUS.COMPLETED]: { label: 'Completed', color: 'bg-green-100 text-green-700', dot: 'bg-green-400' },
}

export default function UserRequestsPage() {
  const { requests, loading, error } = useRequests()
  const [activeFilter, setActiveFilter] = useState('all')

  const tabs = [
    { key: 'all', label: 'All Requests' },
    { key: REQUEST_STATUS.PENDING, label: 'Pending' },
    { key: REQUEST_STATUS.ACCEPTED, label: 'Active' },
    { key: REQUEST_STATUS.COMPLETED, label: 'Completed' },
  ]

  const filtered = activeFilter === 'all' ? requests : requests.filter(r => r.status === activeFilter)

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: 'Inter, sans-serif' }}>

      <div className="flex flex-col gap-3">
        <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">My Requests</h1>
        <p className="text-slate-600 text-lg font-medium">Track the status of all your submitted legal cases.</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-8 overflow-x-auto">
          {tabs.map(({ key, label }) => (
            <button key={key} onClick={() => setActiveFilter(key)}
              className={`flex flex-col items-center border-b-2 pb-3 pt-2 transition-colors whitespace-nowrap ${activeFilter === key ? 'border-[#221a7f] text-[#221a7f]' : 'border-transparent text-slate-500 hover:text-[#221a7f]'}`}>
              <span className="text-sm font-bold">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex flex-col gap-4">
          {[1, 2].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex animate-pulse">
              <div className="w-20 bg-slate-100 min-h-[140px]" />
              <div className="flex-1 p-6 space-y-3">
                <div className="h-5 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-red-500">{error}</p>}

      {!loading && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <span className="material-symbols-outlined text-5xl text-slate-300 block mb-4">description</span>
          <p className="font-bold text-slate-700 text-lg">No requests yet</p>
          <p className="text-slate-500 text-sm mt-1 mb-6">Find a lawyer and send your first legal request.</p>
          <Link href="/lawyers" className="inline-flex items-center gap-2 px-6 py-3 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all">
            <span className="material-symbols-outlined text-sm">person_search</span>
            Find a Lawyer
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {filtered.map((request) => {
          const cfg = statusConfig[request.status] || statusConfig[REQUEST_STATUS.PENDING]
          return (
            <div key={request.id} className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="w-full md:w-20 bg-[#221a7f]/5 flex items-center justify-center py-6 flex-shrink-0">
                <span className="material-symbols-outlined text-3xl text-[#221a7f] opacity-50">description</span>
              </div>
              <div className="flex-1 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between flex-wrap gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${cfg.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(request.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <h3 className="text-slate-900 text-lg font-bold group-hover:text-[#221a7f] transition-colors">{request.subject}</h3>
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">{request.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-sm">schedule</span>
                    <span className="text-xs font-semibold text-slate-500">
                      Submitted {new Date(request.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(request.status === REQUEST_STATUS.ACCEPTED || request.status === REQUEST_STATUS.COMPLETED) && (
                      <Link href={`/dashboard/user/requests/${request.id}/chat`} className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-[#221a7f] text-white hover:bg-[#1a1461] transition-colors">
                        <span className="material-symbols-outlined text-sm">chat</span>
                        Open Chat
                      </Link>
                    )}
                    {request.status === REQUEST_STATUS.PENDING && (
                      <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 font-semibold">
                        Chat opens after acceptance
                      </span>
                    )}
                    {request.status === REQUEST_STATUS.COMPLETED && (
                      <span className="flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-lg bg-green-50 text-green-700">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        Case Completed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
