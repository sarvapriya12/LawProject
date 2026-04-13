'use client'

import Link from 'next/link'
import { useAuthGuard } from '@/hooks/useAuthGuard'
import { useRequests } from '@/hooks/useRequests'
import { REQUEST_STATUS } from '@/lib/constants'

export default function LawyerDashboard() {
  const { profile, loading: authLoading } = useAuthGuard('lawyer')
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
        <p className="text-slate-600 text-lg font-medium">Here's an overview of your practice.</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-8">
          <button className="flex flex-col items-center border-b-2 border-[#221a7f] text-[#221a7f] pb-3 pt-2">
            <span className="text-sm font-bold">Overview</span>
          </button>
          <Link href="/dashboard/lawyer/requests" className="flex flex-col items-center border-b-2 border-transparent text-slate-500 hover:text-[#221a7f] pb-3 pt-2 transition-colors">
            <span className="text-sm font-bold">Requests</span>
          </Link>
          <Link href="/dashboard/lawyer/profile" className="flex flex-col items-center border-b-2 border-transparent text-slate-500 hover:text-[#221a7f] pb-3 pt-2 transition-colors">
            <span className="text-sm font-bold">My Profile</span>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'New Requests', count: pending,   icon: 'inbox',        color: 'text-amber-600',   bg: 'bg-amber-50',      border: 'border-l-amber-400' },
          { label: 'Ongoing Cases', count: accepted,  icon: 'gavel',        color: 'text-[#221a7f]',   bg: 'bg-[#221a7f]/5',   border: 'border-l-[#221a7f]' },
          { label: 'Completed',    count: completed, icon: 'check_circle', color: 'text-green-600',   bg: 'bg-green-50',      border: 'border-l-green-500' },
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

      {/* Action Cards */}
      <div className="grid grid-cols-1 gap-6">

        {/* Requests card */}
        <div className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
          <div className="w-full md:w-1/3 min-h-[160px] bg-gradient-to-br from-[#221a7f] to-indigo-500 flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-6xl opacity-60">inbox</span>
          </div>
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {pending > 0
                  ? <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider rounded">{pending} new</span>
                  : <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider rounded">Up to date</span>
                }
              </div>
              <h3 className="text-slate-900 text-xl font-bold mb-2">Client Requests</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {pending > 0
                  ? `You have ${pending} pending request${pending > 1 ? 's' : ''} waiting for your response.`
                  : 'No pending requests right now. New requests will appear here.'}
              </p>
            </div>
            <div className="flex items-center justify-end border-t border-slate-100 pt-4 mt-4">
              <Link href="/dashboard/lawyer/requests" className="flex items-center gap-2 px-5 py-2 bg-[#221a7f] text-white rounded-lg text-sm font-bold hover:bg-[#221a7f]/90 transition-all">
                View Requests <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Profile status card */}
        <div className="group flex flex-col md:flex-row items-stretch bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
          <div className="w-full md:w-1/3 min-h-[160px] bg-[#221a7f]/5 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-[#221a7f]">
              <span className="material-symbols-outlined text-5xl">manage_accounts</span>
              <span className="text-sm font-bold">Profile</span>
            </div>
          </div>
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wider rounded">Active</span>
              </div>
              <h3 className="text-slate-900 text-xl font-bold mb-2">Your Public Profile</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Keep your profile updated with your latest experience, fees, and description so clients can find you on the marketplace.
              </p>
            </div>
            <div className="flex items-center justify-end border-t border-slate-100 pt-4 mt-4">
              <Link href="/dashboard/lawyer/profile" className="flex items-center gap-2 px-5 py-2 bg-[#221a7f] text-white rounded-lg text-sm font-bold hover:bg-[#221a7f]/90 transition-all">
                Edit Profile <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
