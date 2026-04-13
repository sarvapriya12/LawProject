'use client'

import { CITIES } from '@/lib/constants'

export default function LawyerFilters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })
  const inputClass = "w-full h-11 px-3 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f]/30 focus:border-[#221a7f] transition"

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap gap-4 items-end shadow-sm">
      <div className="flex-1 min-w-36">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">City</label>
        <select value={filters.city} onChange={set('city')} className={inputClass}>
          <option value="">All Cities</option>
          {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="flex-1 min-w-36">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Max Fee {filters.maxFee ? `— ₹${Number(filters.maxFee).toLocaleString('en-IN')}` : ''}
        </label>
        <input type="range" min={0} max={50000} step={500}
          value={filters.maxFee || 50000} onChange={set('maxFee')}
          className="w-full accent-[#221a7f]"
        />
      </div>
      <div className="flex-1 min-w-36">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Min Experience</label>
        <select value={filters.minExperience} onChange={set('minExperience')} className={inputClass}>
          <option value="">Any</option>
          <option value="2">2+ years</option>
          <option value="5">5+ years</option>
          <option value="10">10+ years</option>
          <option value="15">15+ years</option>
        </select>
      </div>
      <div className="flex-1 min-w-36">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Min Rating</label>
        <select value={filters.minRating} onChange={set('minRating')} className={inputClass}>
          <option value="">Any Rating</option>
          <option value="3">3★ & above</option>
          <option value="4">4★ & above</option>
          <option value="4.5">4.5★ & above</option>
        </select>
      </div>
      <button
        onClick={() => onChange({ city: '', maxFee: '', minExperience: '', minRating: '' })}
        className="flex items-center gap-1 text-sm text-slate-400 hover:text-[#221a7f] transition-colors font-semibold"
      >
        <span className="material-symbols-outlined text-sm">close</span>
        Clear
      </button>
    </div>
  )
}
