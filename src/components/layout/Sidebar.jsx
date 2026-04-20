'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/lib/constants'

const userLinks = [
  { href: '/dashboard/user', label: 'Dashboard', icon: 'dashboard' },
  { href: '/dashboard/user/requests', label: 'My Requests', icon: 'description' },
  { href: '/dashboard/user/profile', label: 'Profile', icon: 'manage_accounts' },
  { href: '/lawyers', label: 'Find Lawyers', icon: 'person_search' },
  { href: '/law-assistant', label: 'Law Assistant', icon: 'smart_toy' },
  { href: '/laws', label: 'Laws Directory', icon: 'menu_book' },
]

const lawyerLinks = [
  { href: '/dashboard/lawyer', label: 'Dashboard', icon: 'dashboard' },
  { href: '/dashboard/lawyer/requests', label: 'Client Requests', icon: 'description' },
  { href: '/dashboard/lawyer/profile', label: 'My Profile', icon: 'manage_accounts' },
  { href: '/law-assistant', label: 'Law Assistant', icon: 'smart_toy' },
  { href: '/laws', label: 'Laws Directory', icon: 'menu_book' },
]

export default function Sidebar() {
  const { profile } = useAuth()
  const pathname = usePathname()
  const links = profile?.role === ROLES.LAWYER ? lawyerLinks : userLinks

  return (
    <aside className="w-60 min-h-screen border-r border-slate-200 flex flex-col py-6 px-3" style={{ background: '#f4f5f9', fontFamily: 'Inter, sans-serif' }}>
      <div className="mb-5 px-3">
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Navigation</p>
      </div>
      <nav className="flex flex-col gap-0.5">
        {links.map(({ href, label, icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                active
                  ? 'bg-[#1a1252] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm'
              }`}
            >
              <span className={`material-symbols-outlined text-lg ${active ? 'text-white' : 'text-slate-400'}`}>{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-5 border-t border-slate-200 px-3">
        <div className="flex items-center gap-2 p-3 bg-[#1a1252]/6 rounded-xl border border-[#1a1252]/10">
          <span className="material-symbols-outlined text-[#1a1252] text-sm">smart_toy</span>
          <span className="text-xs font-semibold text-slate-600">AI Assistant Active</span>
        </div>
      </div>
    </aside>
  )
}
