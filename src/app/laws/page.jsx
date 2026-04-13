'use client'
import Navbar from '@/components/layout/Navbar'
import { useState, useMemo } from 'react'
import Link from 'next/link' // Adjust based on your routing library (e.g., 'next/link')

// ============================================================
// DATA & CONSTANTS
// ============================================================
const COUNTRIES = [
  { code: 'india', flag: '🇮🇳', name: 'India', desc: 'Indian Laws & Acts' },
  { code: 'us', flag: '🇺🇸', name: 'United States', desc: 'Federal & State Laws' },
  { code: 'uk', flag: '🇬🇧', name: 'United Kingdom', desc: 'UK Acts & Legislation' },
  { code: 'au', flag: '🇦🇺', name: 'Australia', desc: 'Commonwealth & State Laws' },
  { code: 'ca', flag: '🇨🇦', name: 'Canada', desc: 'Federal & Provincial Acts' },
  { code: 'sg', flag: '🇸🇬', name: 'Singapore', desc: 'Singapore Statutes' },
]

const CATEGORIES = [
  { id: 'all', label: 'All Laws', icon: null },
  { id: 'constitutional', label: 'Constitutional', icon: 'account_balance' },
  { id: 'criminal', label: 'Criminal', icon: 'gavel' },
  { id: 'civil', label: 'Civil & Property', icon: 'home' },
  { id: 'family', label: 'Family', icon: 'family_restroom' },
  { id: 'labour', label: 'Labour', icon: 'engineering' },
  { id: 'consumer', label: 'Consumer', icon: 'shopping_bag' },
  { id: 'cyber', label: 'Cyber & Digital', icon: 'devices' },
  { id: 'tax', label: 'Tax & Finance', icon: 'receipt_long' },
  { id: 'environment', label: 'Environment', icon: 'park' },
]

const LAWS_DATA = {
  india: {
    label: "Indian Laws Directory",
    groups: [
      {
        id: "constitutional",
        title: "Constitutional & Fundamental",
        icon: "account_balance",
        borderColor: "#1a1252",
        badgeBg: "#eef0ff",
        badgeText: "#1a1252",
        cardIcon: "menu_book",
        laws: [
          { name: "Constitution of India, 1950", year: 1950, desc: "The supreme law of India laying down the framework of fundamental rights, directive principles, and the structure of government.", tags: ["Fundamental Rights", "Preamble", "Citizenship"] },
          { name: "Right to Information Act, 2005", year: 2005, desc: "Empowers citizens to request information from public authorities; promotes transparency and accountability in governance.", tags: ["Transparency", "Governance", "RTI"] },
          { name: "Prevention of Corruption Act, 1988", year: 1988, desc: "Penalises public servants for accepting bribes, gratification, and committing acts of corruption in discharge of duties.", tags: ["Anti-Corruption", "Public Officials"] },
        ]
      },
      {
        id: "criminal",
        title: "Criminal Law",
        icon: "gavel",
        borderColor: "#7c2d12",
        badgeBg: "#fff7f0",
        badgeText: "#7c2d12",
        cardIcon: "policy",
        laws: [
          { name: "Bharatiya Nyaya Sanhita (BNS), 2023", year: 2023, desc: "Replaced the Indian Penal Code of 1860. Governs crimes and punishments — murder, theft, fraud, terrorism, and more.", tags: ["Offences", "Punishment", "Replaced IPC"] },
          { name: "Bharatiya Nagarik Suraksha Sanhita, 2023", year: 2023, desc: "Replaced the Code of Criminal Procedure. Governs criminal procedure, trial process, bail, custody, and appeals.", tags: ["Procedure", "Bail", "Replaced CrPC"] },
          { name: "NDPS Act, 1985", year: 1985, desc: "Narcotics Drugs and Psychotropic Substances Act prohibits trafficking, cultivation, and possession of narcotics.", tags: ["Drugs", "Narcotics", "Trafficking"] },
        ]
      },
      {
        id: "civil",
        title: "Civil & Property Law",
        icon: "home",
        borderColor: "#166534",
        badgeBg: "#f0fdf4",
        badgeText: "#166534",
        cardIcon: "account_balance",
        laws: [
          { name: "Code of Civil Procedure, 1908", year: 1908, desc: "Rules governing civil suits, execution of decrees, appeals, and revisions.", tags: ["Civil Suits", "Courts", "Procedure"] },
          { name: "Transfer of Property Act, 1882", year: 1882, desc: "Governs transfer of immovable property by sale, mortgage, lease, gift, exchange.", tags: ["Property Transfer", "Mortgage", "Lease"] },
        ]
      },
      {
        id: "family",
        title: "Family & Personal Law",
        icon: "family_restroom",
        borderColor: "#701a75",
        badgeBg: "#fdf4ff",
        badgeText: "#701a75",
        cardIcon: "family_restroom",
        laws: [
          { name: "Hindu Marriage Act, 1955", year: 1955, desc: "Governs marriage, divorce, maintenance, and child custody for Hindus, Buddhists, Jains, and Sikhs.", tags: ["Marriage", "Divorce", "Custody"] },
          { name: "Domestic Violence Act, 2005", year: 2005, desc: "Provides civil protection orders for women facing domestic violence including physical or sexual abuse.", tags: ["Women Safety", "Protection Orders"] },
        ]
      },
      {
        id: "labour",
        title: "Labour & Employment",
        icon: "engineering",
        borderColor: "#1e40af",
        badgeBg: "#eff6ff",
        badgeText: "#1e40af",
        cardIcon: "work",
        laws: [
          { name: "Industrial Disputes Act, 1947", year: 1947, desc: "Governs resolution of industrial disputes between employers and employees, regulates strikes.", tags: ["Disputes", "Workers", "Strikes"] },
          { name: "Minimum Wages Act, 1948", year: 1948, desc: "Fixes minimum wage rates for workers in scheduled industries to prevent exploitation.", tags: ["Wages", "Workers Rights"] },
        ]
      },
      {
        id: "consumer",
        title: "Consumer & Commerce",
        icon: "shopping_bag",
        borderColor: "#b45309",
        badgeBg: "#fffbeb",
        badgeText: "#b45309",
        cardIcon: "storefront",
        laws: [
          { name: "Consumer Protection Act, 2019", year: 2019, desc: "Protects consumers from unfair trade practices; establishes consumer commissions.", tags: ["Consumer Rights", "Defective Goods"] },
          { name: "Indian Contract Act, 1872", year: 1872, desc: "Governs formation, performance, breach, and remedies of contracts in India.", tags: ["Contracts", "Agreements"] },
        ]
      },
      {
        id: "cyber",
        title: "Cyber & Digital Law",
        icon: "devices",
        borderColor: "#065f46",
        badgeBg: "#ecfdf5",
        badgeText: "#065f46",
        cardIcon: "terminal",
        laws: [
          { name: "Information Technology Act, 2000", year: 2000, desc: "Primary law for e-commerce, cybercrime, digital signatures, and electronic governance.", tags: ["Cybercrime", "E-commerce", "Data"] },
          { name: "Digital Personal Data Protection Act, 2023", year: 2023, desc: "Governs collection, processing, and storage of personal digital data; establishes Data Protection Board.", tags: ["Data Privacy", "DPDP"] },
        ]
      },
      {
        id: "tax",
        title: "Tax & Finance",
        icon: "receipt_long",
        borderColor: "#4c1d95",
        badgeBg: "#f5f3ff",
        badgeText: "#4c1d95",
        cardIcon: "payments",
        laws: [
          { name: "Income Tax Act, 1961", year: 1961, desc: "Levies income tax on individuals, firms, and corporations in India.", tags: ["Income Tax", "ITR"] },
          { name: "Goods and Services Tax Act, 2017", year: 2017, desc: "Unified indirect tax replacing VAT, service tax, excise duty — one nation one tax.", tags: ["GST", "Indirect Tax"] },
        ]
      },
      {
        id: "environment",
        title: "Environment & Land",
        icon: "park",
        borderColor: "#14532d",
        badgeBg: "#f0fdf4",
        badgeText: "#14532d",
        cardIcon: "forest",
        laws: [
          { name: "Environment Protection Act, 1986", year: 1986, desc: "Umbrella legislation for environmental protection, pollution control, and hazardous substances.", tags: ["Pollution", "Environment", "EPA"] },
          { name: "Land Acquisition Act, 2013", year: 2013, desc: "Governs fair compensation, transparency, and rehabilitation for land acquired for projects.", tags: ["Land Acquisition", "Compensation"] },
        ]
      }
    ]
  },
  us: { label: "United States Laws Directory", groups: [] },
  uk: { label: "United Kingdom Laws Directory", groups: [] },
  au: { label: "Australian Laws Directory", groups: [] },
  ca: { label: "Canadian Laws Directory", groups: [] },
  sg: { label: "Singapore Laws Directory", groups: [] }
};

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#logo_laws)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="logo_laws"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function LawsPage() {
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState('all')
  const [currentCountry, setCurrentCountry] = useState('india')
  const [isCountryOpen, setIsCountryOpen] = useState(false)

  const activeCountryData = LAWS_DATA[currentCountry]

  const filteredGroups = useMemo(() => {
    return activeCountryData.groups
      .filter(group => activeCat === 'all' || group.id === activeCat)
      .map(group => ({
        ...group,
        laws: group.laws.filter(law => {
          const s = search.toLowerCase()
          return !search || 
            law.name.toLowerCase().includes(s) || 
            law.desc.toLowerCase().includes(s) || 
            law.tags.some(t => t.toLowerCase().includes(s))
        })
      }))
      .filter(group => group.laws.length > 0)
  }, [currentCountry, activeCat, search])

  const totalLaws = activeCountryData.groups.reduce((a, g) => a + g.laws.length, 0)

  return (
    <div className="min-h-screen" style={{ background: '#e8eaef', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header (Nav) */}
      <Navbar />

      {/* Hero Section */}
      <div style={{ background: 'linear-gradient(135deg, #1a1252 0%, #2d1f9e 60%, #1a1252 100%)' }} className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white/80 text-xs font-bold uppercase tracking-widest mb-6">
            <span className="material-symbols-outlined text-sm">public</span>
            {activeCountryData.label}
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
            Find the Law<br />
            <span className="text-blue-300">That Applies to You</span>
          </h1>
          <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
            {totalLaws}+ laws organized into {activeCountryData.groups.length} categories. Search, explore, and understand your rights.
          </p>
          <div className="relative max-w-xl mx-auto">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search laws, acts, rights..."
              className="w-full h-[52px] pl-12 pr-4 py-3.5 rounded-xl bg-white text-slate-800 text-sm font-medium shadow-xl focus:outline-none focus:ring-2 focus:ring-white/40"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all border ${
                activeCat === cat.id 
                ? 'bg-[#1a1252] text-white border-[#1a1252] shadow-md' 
                : 'bg-white text-slate-600 border-slate-200 hover:border-[#1a1252] hover:text-[#1a1252]'
              }`}
            >
              {cat.icon && <span className="material-symbols-outlined text-sm">{cat.icon}</span>}
              {cat.label}
            </button>
          ))}
        </div>

        {/* Directory Content */}
        {filteredGroups.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <span className="material-symbols-outlined text-5xl mb-3 block">search_off</span>
            <p className="text-lg font-semibold">No laws match your search.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredGroups.map(group => (
              <section key={group.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm" style={{ background: group.badgeBg }}>
                    <span className="material-symbols-outlined" style={{ color: group.borderColor }}>{group.icon}</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900">{group.title}</h2>
                    <p className="text-xs text-slate-500 font-medium">{group.laws.length} active statutes</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.laws.map((law, i) => (
                    <div key={i}
                      className="bg-white rounded-xl border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all p-6 flex flex-col gap-3 group cursor-default"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-slate-900 font-bold text-sm leading-snug flex-1 group-hover:text-indigo-900 transition-colors">
                          {law.name}
                        </h3>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: group.badgeBg, color: group.borderColor }}>
                          {law.year}
                        </span>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">
                        {law.desc}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                        {law.tags.map(tag => (
                          <span key={tag} className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-100 uppercase tracking-tighter">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-20 rounded-3xl p-10 text-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#1a1252,#2d1f9e)' }}>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-white mb-2">Need help with a specific law?</h3>
            <p className="text-white/70 mb-8 max-w-xl mx-auto">Connect with a verified lawyer or use our legal assessment tools to understand your specific situation.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/lawyers" className="px-8 py-3.5 bg-white text-[#1a1252] font-bold rounded-xl hover:shadow-xl transition-all text-sm">
                Find a Lawyer
              </Link>
              <Link href="/signup/user" className="px-8 py-3.5 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-all text-sm border border-white/20 backdrop-blur-sm">
                Join Platform Free
              </Link>
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-slate-200 py-10 px-6 text-center text-slate-400 text-sm bg-white mt-20">
        <div className="max-w-4xl mx-auto space-y-4">
          <p className="font-bold text-slate-500">© 2024 UniLaw Platforms Inc.</p>
          <p className="text-xs leading-relaxed opacity-75">
            Disclaimer: This directory is a general information portal. The summaries provided are not legal advice. For specific cases, always consult with a qualified legal professional licensed in your jurisdiction.
          </p>
        </div>
      </footer>
    </div>
  )
}