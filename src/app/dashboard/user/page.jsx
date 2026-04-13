'use client'

import Link from 'next/link'
import { useRequests } from '@/hooks/useRequests'
import { useAuthGuard } from '@/hooks/useAuthGuard'
import { REQUEST_STATUS } from '@/lib/constants'

export default function UserDashboard() {
  const { profile, loading: authLoading } = useAuthGuard('user')
  const { requests, loading } = useRequests()

  const pending   = requests.filter(r => r.status === REQUEST_STATUS.PENDING).length
  const accepted  = requests.filter(r => r.status === REQUEST_STATUS.ACCEPTED).length
  const completed = requests.filter(r => r.status === REQUEST_STATUS.COMPLETED).length

  if (authLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <span className="material-symbols-outlined text-4xl animate-spin" style={{ animationDuration: '1s' }}>progress_activity</span>
        <p className="text-sm font-medium">Loading...</p>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="flex flex-col gap-3">
        <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">
          Welcome, {profile?.full_name?.split(' ')[0] ?? 'there'} 👋
        </h1>
        <p className="text-slate-600 text-lg font-medium">Here's an overview of your legal activity.</p>
      </div>

      <div className="border-b border-slate-200">
        <div className="flex gap-8">
          <button className="flex flex-col items-center border-b-2 border-[#221a7f] text-[#221a7f] pb-3 pt-2">
            <span className="text-sm font-bold">Overview</span>
          </button>
          <Link href="/dashboard/user/requests" className="flex flex-col items-center border-b-2 border-transparent text-slate-500 hover:text-[#221a7f] pb-3 pt-2 transition-colors">
            <span className="text-sm font-bold">My Requests</span>
          </Link>
          <Link href="/lawyers" className="flex flex-col items-center border-b-2 border-transparent text-slate-500 hover:text-[#221a7f] pb-3 pt-2 transition-colors">
            <span className="text-sm font-bold">Find Lawyers</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Pending', count: pending, icon: 'pending', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-l-amber-400' },
          { label: 'In Progress', count: accepted, icon: 'gavel', color: 'text-[#221a7f]', bg: 'bg-[#221a7f]/5', border: 'border-l-[#221a7f]' },
          { label: 'Completed', count: completed, icon: 'check_circle', color: 'text-green-600', bg: 'bg-green-50', border: 'border-l-green-500' },
        ].map(({ label, count, icon, color, bg, border }) => (
          <div key={label} className={`bg-white border border-slate-200 border-l-4 ${border} rounded-xl p-5 flex items-center gap-4`}>
            <div className={`w-12 h-12 rounded-full ${bg} flex items-center justify-center`}>
              <span className={`material-symbols-outlined ${color}`}>{icon}</span>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900">{loading ? '—' : count}</p>
              <p className="text-sm text-slate-500 font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
          <div className="w-full md:w-1/3 min-h-[160px] bg-gradient-to-br from-[#221a7f] to-indigo-500 flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-6xl opacity-60">person_search</span>
          </div>
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-[#221a7f]/10 text-[#221a7f] text-[10px] font-bold uppercase tracking-wider rounded">Get Started</span>
              </div>
              <h3 className="text-slate-900 text-xl font-bold mb-2">Find Your Legal Advisor</h3>
              <p className="text-slate-600 text-sm leading-relaxed">Browse verified lawyers across India. Filter by city, experience, fees, and ratings.</p>
            </div>
            <div className="flex items-center justify-end border-t border-slate-100 pt-4 mt-4">
              <Link href="/lawyers" className="flex items-center gap-2 px-5 py-2 bg-[#221a7f] text-white rounded-lg text-sm font-bold hover:bg-[#221a7f]/90 transition-all">
                Browse Lawyers <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
          <div className="w-full md:w-1/3 min-h-[160px] bg-[#221a7f]/5 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-[#221a7f]">
              <span className="material-symbols-outlined text-5xl">description</span>
              <span className="text-sm font-bold">My Cases</span>
            </div>
          </div>
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wider rounded">Active</span>
              </div>
              <h3 className="text-slate-900 text-xl font-bold mb-2">Track Your Requests</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                You have <strong>{loading ? '...' : pending + accepted}</strong> active requests. Monitor their status and communicate with your lawyer.
              </p>
            </div>
            <div className="flex items-center justify-end border-t border-slate-100 pt-4 mt-4">
              <Link href="/dashboard/user/requests" className="flex items-center gap-2 px-5 py-2 bg-[#221a7f] text-white rounded-lg text-sm font-bold hover:bg-[#221a7f]/90 transition-all">
                View Requests <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
