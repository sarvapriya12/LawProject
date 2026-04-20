'use client'

import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'

export default function NearYouPage() {
  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />

      <main className="max-w-[1024px] mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="border-b border-slate-200">
          <div className="flex gap-8 overflow-x-auto">
            {[
              { label: 'All Lawyers', href: '/lawyers', active: false },
              { label: 'Top Rated', href: '/lawyers/top-rated', active: false },
              { label: 'Near You', href: '/lawyers/near-you', active: true }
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

        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">Lawyers Near You</h1>
              <p className="text-slate-600 text-lg font-medium mt-2">Location-aware lawyer discovery is being built.</p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-700 border border-amber-200">
              Upcoming
            </span>
          </div>

          <div className="mt-8 p-6 rounded-lg border border-dashed border-slate-300 bg-slate-50">
            <p className="text-slate-700 text-sm leading-relaxed">
              We are preparing this feature to automatically suggest lawyers close to your location.
              For now, you can browse all verified lawyers or check top-rated experts.
            </p>
            <div className="mt-4 flex gap-3 flex-wrap">
              <Link href="/lawyers" className="px-4 py-2 rounded-lg bg-[#221a7f] text-white text-sm font-bold hover:bg-[#221a7f]/90 transition-all">
                Browse All Lawyers
              </Link>
              <Link href="/lawyers/top-rated" className="px-4 py-2 rounded-lg border-2 border-[#221a7f] text-[#221a7f] text-sm font-bold hover:bg-[#221a7f] hover:text-white transition-all">
                See Top Rated
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
