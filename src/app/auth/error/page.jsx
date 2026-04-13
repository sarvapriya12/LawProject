import Link from 'next/link'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_err)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_err"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-[#f6f6f8] flex flex-col items-center justify-center px-4" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="text-[#221a7f] mb-6"><Logo className="w-12 h-12" /></div>
      <div className="bg-white rounded-xl shadow-sm border border-[#221a7f]/10 p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-red-500 text-3xl">error</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 mb-2">Authentication Error</h1>
        <p className="text-slate-500 text-sm leading-relaxed mb-8">
          Something went wrong during authentication. Your link may have expired or already been used.
        </p>
        <div className="flex flex-col gap-3">
          <Link href="/login" className="w-full py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all text-center">
            Back to Login
          </Link>
          <Link href="/signup/user" className="w-full py-4 border-2 border-slate-200 text-slate-700 font-semibold rounded-lg hover:border-[#221a7f]/30 transition-colors text-center text-sm">
            Create a New Account
          </Link>
        </div>
      </div>
    </div>
  )
}
