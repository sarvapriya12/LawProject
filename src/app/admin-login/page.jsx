'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_admin_login)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_admin_login"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const inputClass = 'w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition'

  const handleAdminLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profileError || profile?.role !== 'admin') {
      await supabase.auth.signOut()
      setError('Access denied. This portal is for administrators only.')
      setLoading(false)
      return
    }

    router.push('/admin')
  }

  return (
    <div className="min-h-screen bg-[#f6f6f8] flex flex-col" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="flex items-center justify-between border-b border-[#221a7f]/10 bg-white px-6 md:px-10 lg:px-40 py-3">
        <Link href="/" className="flex items-center gap-3 text-[#221a7f]">
          <Logo className="w-6 h-6" />
          <h2 className="text-xl font-black tracking-tight">UniLaw</h2>
        </Link>
        <Link href="/login" className="text-[#221a7f] font-semibold text-sm hover:underline">User / Lawyer Login</Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-10">
            <div className="w-14 h-14 rounded-xl bg-[#221a7f]/10 flex items-center justify-center mb-4 text-[#221a7f]">
              <span className="material-symbols-outlined text-3xl">admin_panel_settings</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Admin Login</h1>
            <p className="text-slate-500 mt-2 text-sm">Secure access to the UniLaw administration portal.</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-[#221a7f]/10 p-8">
            <form onSubmit={handleAdminLogin} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-slate-700 text-sm font-medium">Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="admin@unilaw.com"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-slate-700 text-sm font-medium">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
                  <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">error</span>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20 mt-1"
              >
                {loading ? 'Signing in...' : 'Enter Admin Portal'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
