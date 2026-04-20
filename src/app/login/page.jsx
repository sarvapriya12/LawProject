'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ROLES } from '@/lib/constants'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_login)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_login"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get('next')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false); return }

    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', data.user.id).single()

    // Redirect to ?next= if present, otherwise role-based default
    if (nextPath) {
      router.push(nextPath)
    } else if (profile?.role === ROLES.LAWYER) {
      router.push('/dashboard/lawyer')
    } else if (profile?.role === ROLES.ADMIN) {
      router.push('/admin')
    } else {
      router.push('/dashboard/user')
    }
  }

  const inputClass = "w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition"

  return (
    <div className="min-h-screen bg-[#f6f6f8] flex flex-col" style={{ fontFamily: 'Inter, sans-serif' }}>

      <header className="flex items-center justify-between border-b border-[#221a7f]/10 bg-white px-6 md:px-10 lg:px-40 py-3">
        <Link href="/" className="flex items-center gap-3 text-[#221a7f]">
          <Logo className="w-6 h-6" />
          <h2 className="text-xl font-black tracking-tight">UniLaw</h2>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden md:block text-slate-600 text-sm">Don't have an account?</span>
          <Link href="/signup/user" className="text-[#221a7f] font-semibold text-sm hover:underline">Sign up</Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">

          <div className="flex flex-col items-center mb-10">
            <div className="text-[#221a7f] mb-4"><Logo className="w-12 h-12" /></div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Welcome Back</h1>
            <p className="text-slate-500 mt-2 text-sm">Sign in to your UniLaw account</p>
            {nextPath && (
              <div className="mt-3 flex items-center gap-2 px-4 py-2 bg-[#221a7f]/5 border border-[#221a7f]/20 rounded-lg">
                <span className="material-symbols-outlined text-[#221a7f] text-sm">lock</span>
                <p className="text-xs text-slate-600 font-medium">Sign in to continue to your destination</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-[#221a7f]/10 p-8">
            <form onSubmit={handleLogin} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-slate-700 text-sm font-medium">Email Address</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className={inputClass} placeholder="you@example.com" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-700 text-sm font-medium">Password</label>
                  <a href="#" className="text-xs text-[#221a7f] hover:underline">Forgot password?</a>
                </div>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  className={inputClass} placeholder="••••••••" />
              </div>

              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
                  <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">error</span>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20 mt-1 flex items-center justify-center gap-2">
                {loading ? 'Signing in...' : (<>Sign In <span className="material-symbols-outlined text-sm">arrow_forward</span></>)}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium">OR</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link href="/signup/user" className="py-3 border-2 border-slate-200 text-slate-700 font-semibold rounded-lg hover:border-[#221a7f]/30 transition-colors text-sm text-center">
                Join as Client
              </Link>
              <Link href="/signup/lawyer" className="py-3 border-2 border-slate-200 text-slate-700 font-semibold rounded-lg hover:border-[#221a7f]/30 transition-colors text-sm text-center">
                Join as Lawyer
              </Link>
            </div>

            <div className="mt-4 text-center">
              <Link href="/admin-login" className="text-xs font-semibold text-slate-500 hover:text-[#221a7f] transition-colors">
                Admin Login
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            Protected by enterprise-grade encryption. Your data is safe with us.
          </p>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 py-6 px-6">
        <div className="max-w-md mx-auto flex justify-center gap-8 text-sm text-slate-400">
          <a className="hover:text-[#221a7f]" href="#">Privacy Policy</a>
          <a className="hover:text-[#221a7f]" href="#">Terms of Service</a>
          <a className="hover:text-[#221a7f]" href="#">Help Center</a>
        </div>
      </footer>
    </div>
  )
}

// Wrap in Suspense because useSearchParams() requires it in Next.js App Router
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f6f6f8] flex items-center justify-center"><p className="text-slate-400 text-sm">Loading...</p></div>}>
      <LoginForm />
    </Suspense>
  )
}
