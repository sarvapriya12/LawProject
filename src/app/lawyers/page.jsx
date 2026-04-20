'use client'

import { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import LawyerCard from '@/components/lawyers/LawyerCard'
import LawyerFilters from '@/components/lawyers/LawyerFilters'
import { useLawyers } from '@/hooks/useLawyers'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_lawyers)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_lawyers"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

export default function LawyersPage() {
  const [filters, setFilters] = useState({ city: '', maxFee: '', minExperience: '', minRating: '' })
  const { lawyers, loading, error } = useLawyers(filters)

  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />

      <main className="max-w-[1024px] mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Header */}
        <div className="flex flex-col gap-3">
          <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">Find a Legal Expert</h1>
          <p className="text-slate-600 text-lg font-medium">Browse verified professionals across India.</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200">
          <div className="flex gap-8 overflow-x-auto">
            {[
              { label: 'All Lawyers', href: '/lawyers', active: true },
              { label: 'Top Rated', href: '/lawyers/top-rated', active: false },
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

        {/* Filters */}
        <LawyerFilters filters={filters} onChange={setFilters} />

        {/* Results count */}
        {!loading && !error && (
          <p className="text-sm text-slate-500 font-medium">{lawyers.length} lawyer{lawyers.length !== 1 ? 's' : ''} found</p>
        )}

        {/* Loading Skeletons */}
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
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-4">person_search</span>
            <p className="font-bold text-slate-700 text-lg">No lawyers found</p>
            <p className="text-slate-500 text-sm mt-1">Try adjusting your filters.</p>
          </div>
        )}

        {/* Lawyer List — news feed style */}
        {!loading && lawyers.length > 0 && (
          <div className="grid grid-cols-1 gap-6">
            {lawyers.map(lawyer => (
              <LawyerCard key={lawyer.id} lawyer={lawyer} />
            ))}
          </div>
        )}

        {!loading && lawyers.length > 0 && (
          <div className="flex justify-center py-6">
            <button className="px-8 py-3 border-2 border-[#221a7f] text-[#221a7f] font-bold rounded-lg hover:bg-[#221a7f] hover:text-white transition-all">
              Load More
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
