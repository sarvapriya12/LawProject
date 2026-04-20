'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/lib/constants'
import { useRouter } from 'next/navigation'
import { getSignedUrl } from '@/lib/helpers/getSignedUrl'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_nav)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_nav"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const router = useRouter()
  const [avatarUrl, setAvatarUrl] = useState(null)
  const dashboardHref = profile?.role === ROLES.LAWYER ? '/dashboard/lawyer' : '/dashboard/user'
  const isAdmin = profile?.role === ROLES.ADMIN

  const handleSignOut = async () => { await signOut(); router.push('/') }

  useEffect(() => {
    let isMounted = true

    const resolveAvatar = async () => {
      const photoPath = profile?.photo_url
      if (!photoPath) {
        if (isMounted) setAvatarUrl(null)
        return
      }

      if (photoPath.startsWith('http')) {
        if (isMounted) setAvatarUrl(photoPath)
        return
      }

      try {
        const signedUrl = await getSignedUrl(photoPath)
        if (isMounted) setAvatarUrl(signedUrl)
      } catch {
        if (isMounted) setAvatarUrl(null)
      }
    }

    resolveAvatar()
    return () => { isMounted = false }
  }, [profile?.photo_url])

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#1a1252]/10 bg-white/95 backdrop-blur-sm px-6 lg:px-20 py-3.5" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="flex items-center gap-6">
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1a1252]/10 flex items-center justify-center border-2 border-[#1a1252]/20 overflow-hidden">
              {avatarUrl
                ? <img src={avatarUrl} alt={profile.full_name} className="w-full h-full rounded-full object-cover" />
                : <span className="material-symbols-outlined text-[#1a1252] text-xl">account_circle</span>}
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-sm font-bold text-slate-900 leading-none">{profile?.full_name || 'User'}</span>
              <span className="text-xs text-slate-500 capitalize mt-0.5">{profile?.role || 'Member'}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <Link href="/lawyers" className="text-slate-600 hover:text-[#1a1252] transition-colors">Find Lawyers</Link>
          <Link href="/laws" className="text-slate-600 hover:text-[#1a1252] transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">menu_book</span>
            Laws
          </Link>
          <Link href="/law-assistant" className="text-slate-600 hover:text-[#1a1252] transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">smart_toy</span>
            Law Assistant
          </Link>
          {user && !isAdmin && (
            <Link href={dashboardHref} className="text-slate-600 hover:text-[#1a1252] transition-colors">Dashboard</Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold bg-[#1a1252] text-white hover:bg-[#130e3d] transition-all">
              <span className="material-symbols-outlined text-base">admin_panel_settings</span>
              Admin Portal
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
          <div className="flex items-center gap-2 text-[#1a1252]">
            <span className="material-symbols-outlined">gavel</span>
            <Link href="/" className="text-lg font-black tracking-tight">UniLaw</Link>
          </div>
          {user ? (
            <button onClick={handleSignOut} className="text-sm text-slate-500 hover:text-[#1a1252] font-semibold transition-colors ml-1">
              Sign Out
            </button>
          ) : (
            <Link href="/login" className="text-sm px-4 py-2 bg-[#1a1252] text-white rounded-lg font-bold hover:bg-[#130e3d] transition-all">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
