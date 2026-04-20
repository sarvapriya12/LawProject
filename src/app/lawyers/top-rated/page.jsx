'use client'

import { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import LawyerCard from '@/components/lawyers/LawyerCard'
import LawyerFilters from '@/components/lawyers/LawyerFilters'
import { useLawyers } from '@/hooks/useLawyers'

export default function TopRatedLawyersPage() {
  const [filters, setFilters] = useState({ city: '', maxFee: '', minExperience: '', minRating: '' })
  const { lawyers, loading, error } = useLawyers(filters, { sortBy: 'merit' })

  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />

      <main className="max-w-[1024px] mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">Top Rated Lawyers</h1>
          <p className="text-slate-600 text-lg font-medium">Ranked by merit using rating and total review count.</p>
        </div>

        <div className="border-b border-slate-200">
          <div className="flex gap-8 overflow-x-auto">
            {[
              { label: 'All Lawyers', href: '/lawyers', active: false },
              { label: 'Top Rated', href: '/lawyers/top-rated', active: true },
              { label: 'Near You', href: '/lawyers/near-you', active: false }
            ].map((tab) => (
              <Link
                key={tab.label}
                href={tab.href}
                className={`flex flex-col items-center border-b-2 pb-3 pt-2 transition-colors whitespace-nowrap ${tab.active ? 'border-[#221a7f] text-[#221a7f]' : 'border-transparent text-slate-500 hover:text-[#221a7f]'}`}
              >
                <span className="text-sm font-bold">{tab.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <LawyerFilters filters={filters} onChange={setFilters} />

        {!loading && !error && (
          <p className="text-sm text-slate-500 font-medium">{lawyers.length} lawyer{lawyers.length !== 1 ? 's' : ''} ranked by merit</p>
        )}

        {loading && (
          <div className="grid grid-cols-1 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex animate-pulse">
                <div className="w-1/3 bg-slate-200 min-h-[180px]" />
                <div className="flex-1 p-6 space-y-3">
                  <div className="h-5 bg-slate-200 rounded w-1/2" />
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-red-500">{error}</p>}

        {!loading && !error && lawyers.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-4">leaderboard</span>
            <p className="font-bold text-slate-700 text-lg">No top rated lawyers found</p>
            <p className="text-slate-500 text-sm mt-1">Try adjusting your filters.</p>
          </div>
        )}

        {!loading && lawyers.length > 0 && (
          <div className="grid grid-cols-1 gap-6">
            {lawyers.map(lawyer => (
              <LawyerCard key={lawyer.id} lawyer={lawyer} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
