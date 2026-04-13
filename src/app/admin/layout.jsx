'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: 'dashboard', exact: true },
  { href: '/admin/lawyers', label: 'Lawyers', icon: 'gavel' },
  { href: '/admin/users', label: 'Users', icon: 'group' },
  { href: '/admin/requests', label: 'Requests', icon: 'description' },
  { href: '/admin/reviews', label: 'Reviews', icon: 'star' },
]

export default function AdminLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { profile, signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  return (
    <div className="flex min-h-screen" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* ── Sidebar ── */}
      <aside className="w-64 flex-shrink-0 flex flex-col sticky top-0 h-screen" style={{ background: '#0f0b38' }}>

        {/* Logo */}
        <div className="px-6 py-6 border-b" style={{ borderColor: 'rgba(212,160,23,0.15)' }}>
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#d4a017' }}>
              <span className="material-symbols-outlined text-white" style={{ fontSize: '18px' }}>gavel</span>
            </div>
            <div>
              <span className="text-white font-black text-base tracking-tight">UniLaw</span>
              <span className="block text-xs font-semibold" style={{ color: 'rgba(212,160,23,0.8)' }}>Admin Portal</span>
            </div>
          </Link>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-5 flex flex-col gap-1 overflow-y-auto">
          {navItems.map(item => {
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: active ? 'rgba(212,160,23,0.15)' : 'transparent',
                  color: active ? '#f0c860' : 'rgba(255,255,255,0.6)',
                  borderLeft: active ? '3px solid #d4a017' : '3px solid transparent',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Admin profile + sign out */}
        <div className="px-4 py-5 border-t" style={{ borderColor: 'rgba(212,160,23,0.15)' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(212,160,23,0.2)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#f0c860' }}>shield_person</span>
            </div>
            <div>
              <p className="text-white text-sm font-bold leading-none truncate max-w-[120px]">{profile?.full_name || 'Admin'}</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(212,160,23,0.7)' }}>Administrator</p>
            </div>
          </div>
          <Link href="/" className="flex items-center gap-2 text-xs font-semibold mb-2 transition-colors" style={{ color: 'rgba(255,255,255,0.4)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_back</span>
            Back to site
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-xs font-semibold transition-colors w-full"
            style={{ color: 'rgba(255,100,100,0.7)' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>logout</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 flex flex-col min-h-screen" style={{ background: '#f4f3f8' }}>
        <div className="flex-1 px-8 py-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
