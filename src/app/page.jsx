import Link from 'next/link'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#logo_clip)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="logo_clip"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

const LAW_CATEGORIES = [
  { icon: 'account_balance', label: 'Constitutional', count: 3 },
  { icon: 'gavel', label: 'Criminal', count: 5 },
  { icon: 'home', label: 'Civil & Property', count: 5 },
  { icon: 'family_restroom', label: 'Family', count: 6 },
  { icon: 'engineering', label: 'Labour', count: 5 },
  { icon: 'shopping_bag', label: 'Consumer', count: 4 },
  { icon: 'devices', label: 'Cyber', count: 3 },
  { icon: 'receipt_long', label: 'Tax', count: 4 },
  { icon: 'park', label: 'Environment', count: 3 },
]

export default function HomePage() {
  return (
    <div className="min-h-screen text-slate-900" style={{ background: '#e8eaef', fontFamily: 'Inter, sans-serif' }}>

      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-[#1a1252]/10 bg-white/95 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#1a1252]">
            <Logo className="w-8 h-8" />
            <h1 className="text-xl font-black tracking-tight text-[#1a1252]">UniLaw</h1>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a className="text-sm font-semibold text-slate-600 hover:text-[#1a1252] transition-colors" href="#how">How it Works</a>
            <Link className="text-sm font-semibold text-slate-600 hover:text-[#1a1252] transition-colors flex items-center gap-1" href="/laws">
              <span className="material-symbols-outlined text-sm">menu_book</span>Laws
            </Link>
            <Link className="text-sm font-semibold text-slate-600 hover:text-[#1a1252] transition-colors" href="/lawyers">Find Lawyers</Link>
            <Link className="text-sm font-semibold text-slate-600 hover:text-[#1a1252] transition-colors flex items-center gap-1" href="/law-assistant">
              <span className="material-symbols-outlined text-sm">smart_toy</span>
              Law Assistant
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 text-sm font-semibold text-[#1a1252] hover:bg-[#1a1252]/5 rounded-lg transition-all">Log In</Link>
            <Link href="/signup/user" className="px-5 py-2 text-sm font-bold text-white bg-[#1a1252] rounded-lg hover:bg-[#130e3d] hover:shadow-lg transition-all">Join Free</Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <div style={{ background: 'linear-gradient(135deg,#1a1252 0%,#2d1f9e 55%,#1a1252 100%)' }} className="py-20 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white/80 text-xs font-bold uppercase tracking-widest mb-6">
              <span className="material-symbols-outlined text-sm">verified</span>
              The Unified Legal Platform for India
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
              Legal Solutions<br />
              <span className="text-blue-300">Simplified.</span>
            </h1>
            <p className="text-lg text-white/70 max-w-2xl mx-auto mb-10">
              Bridging the gap between legal expertise and those who need it most. Find lawyers, understand laws, manage cases — all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/lawyers" className="px-8 py-3.5 bg-white text-[#1a1252] font-bold rounded-xl hover:shadow-xl transition-all">
                Find a Lawyer
              </Link>
              <Link href="/laws" className="px-8 py-3.5 bg-white/10 border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">menu_book</span>
                Browse Laws
              </Link>
            </div>
          </div>
        </div>

        {/* Split Role Cards */}
        <div className="container max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-center text-2xl font-black text-slate-900 mb-2">Choose Your Path</h2>
          <p className="text-center text-slate-500 text-sm mb-10">Whether you need legal help or provide it, UniLaw is built for you.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Client */}
            <div className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
              <div className="h-52 bg-gradient-to-br from-[#1a1252] via-indigo-700 to-slate-700 flex items-center justify-center relative">
                <span style={{ fontSize: '72px', opacity: 0.15 }}>🏛</span>
                <div className="absolute bottom-4 left-5">
                  <span className="bg-white text-[#1a1252] text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">For Individuals</span>
                </div>
              </div>
              <div className="p-7 flex-1 flex flex-col">
                <h3 className="text-2xl font-bold mb-3 text-slate-900">I am a Client</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6">Connect with verified lawyers, submit case requests, and track your legal matters — all in one secure dashboard.</p>
                <ul className="space-y-2 mb-7 text-sm text-slate-500">
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[#1a1252] text-base">verified_user</span>Verified &amp; Vetted Attorneys</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[#1a1252] text-base">payments</span>Transparent Fee Structures</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[#1a1252] text-base">description</span>Document Management</li>
                </ul>
                <Link href="/lawyers" className="mt-auto w-full py-3.5 bg-[#1a1252] text-white font-bold rounded-xl hover:bg-[#130e3d] transition-all flex items-center justify-center gap-2 text-sm">
                  Find a Lawyer <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Lawyer */}
            <div className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
              <div className="h-52 bg-gradient-to-br from-slate-700 via-slate-800 to-[#1a1252] flex items-center justify-center relative">
                <span style={{ fontSize: '72px', opacity: 0.15 }}>⚖️</span>
                <div className="absolute bottom-4 left-5">
                  <span className="bg-white text-[#1a1252] text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">For Professionals</span>
                </div>
              </div>
              <div className="p-7 flex-1 flex flex-col">
                <h3 className="text-2xl font-bold mb-3 text-slate-900">I am a Lawyer</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6">Manage client requests, build your digital presence, and grow your practice with verified client leads.</p>
                <ul className="space-y-2 mb-7 text-sm text-slate-500">
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[#1a1252] text-base">dashboard</span>Practice Management Tools</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[#1a1252] text-base">group_add</span>High-Quality Client Leads</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[#1a1252] text-base">star</span>Review &amp; Reputation System</li>
                </ul>
                <Link href="/signup/lawyer" className="mt-auto w-full py-3.5 border-2 border-[#1a1252] text-[#1a1252] font-bold rounded-xl hover:bg-[#1a1252] hover:text-white transition-all flex items-center justify-center gap-2 text-sm">
                  Join as Provider <span className="material-symbols-outlined text-sm">business_center</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Laws Directory Section */}
        <div className="bg-white border-t border-b border-slate-200 py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1a1252]/8 text-[#1a1252] text-xs font-bold uppercase tracking-wider mb-4">
                <span className="material-symbols-outlined text-sm">menu_book</span>
                Laws Directory
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-2">Know Your Rights</h2>
              <p className="text-slate-500 max-w-xl mx-auto text-sm">Browse 38+ major Indian laws organized into 9 categories — from constitutional rights to cyber law.</p>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-9 gap-3 mb-8">
              {LAW_CATEGORIES.map(c => (
                <Link key={c.label} href="/laws"
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#f2f3f7] border border-[#1a1252]/8 hover:bg-[#1a1252] hover:border-[#1a1252] group transition-all text-center">
                  <span className="material-symbols-outlined text-[#1a1252] group-hover:text-white text-2xl transition-colors">{c.icon}</span>
                  <span className="text-[10px] font-bold text-slate-700 group-hover:text-white leading-tight transition-colors">{c.label}</span>
                  <span className="text-[9px] font-semibold text-slate-400 group-hover:text-white/60 transition-colors">{c.count} laws</span>
                </Link>
              ))}
            </div>

            <div className="text-center">
              <Link href="/laws" className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#1a1252] text-white font-bold rounded-xl hover:bg-[#130e3d] transition-all text-sm shadow-lg shadow-[#1a1252]/20">
                <span className="material-symbols-outlined text-sm">menu_book</span>
                Explore Full Laws Directory
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>

        {/* How it Works */}
        <div className="py-16 px-6" id="how">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-slate-900 mb-2">How UniLaw Works</h2>
              <p className="text-slate-500">Get started in minutes — no legal jargon required.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { step: '01', icon: 'person_add', title: 'Create Your Account', desc: 'Sign up as a client or legal professional in under 2 minutes.' },
                { step: '02', icon: 'person_search', title: 'Find & Connect', desc: 'Browse verified lawyers by specialization, city, experience, and fees.' },
                { step: '03', icon: 'gavel', title: 'Manage Your Case', desc: 'Submit requests, track progress, and get resolution — all on one platform.' },
              ].map(s => (
                <div key={s.step} className="bg-white rounded-2xl border border-slate-200 p-6 relative">
                  <div className="text-5xl font-black text-[#1a1252]/5 absolute top-4 right-5">{s.step}</div>
                  <div className="w-11 h-11 bg-[#1a1252]/8 rounded-xl flex items-center justify-center mb-4">
                    <span className="material-symbols-outlined text-[#1a1252]">{s.icon}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 mb-2">{s.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trust */}
        <div className="py-12 px-6 bg-white border-t border-slate-200">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: 'shield', title: 'Verified Experts', desc: 'Every professional is rigorously vetted for credentials and experience.' },
              { icon: 'lock', title: 'Secure Platform', desc: 'Enterprise-grade encryption and Supabase security protect your data.' },
              { icon: 'balance', title: 'Transparent Process', desc: 'Clear communication and honest pricing at every step of your case.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center text-center p-4">
                <div className="w-12 h-12 rounded-full bg-[#1a1252]/8 flex items-center justify-center text-[#1a1252] mb-4">
                  <span className="material-symbols-outlined">{icon}</span>
                </div>
                <h4 className="font-bold text-slate-900 mb-2">{title}</h4>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="py-16 px-6" style={{ background: 'linear-gradient(135deg,#1a1252,#2d1f9e)' }}>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-black text-white mb-3">Ready to Get Started?</h2>
            <p className="text-white/70 mb-8">Join thousands of clients and lawyers on India's fastest-growing legal platform.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/signup/user" className="px-8 py-3.5 bg-white text-[#1a1252] font-bold rounded-xl hover:shadow-xl transition-all">
                Sign Up as Client
              </Link>
              <Link href="/signup/lawyer" className="px-8 py-3.5 bg-white/10 border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all">
                Join as Lawyer
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1a1252]/10 py-10 px-6 bg-white">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-[#1a1252]">
            <Logo className="w-6 h-6" />
            <span className="text-lg font-black">UniLaw</span>
          </div>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link className="hover:text-[#1a1252] transition-colors" href="/laws">Laws Directory</Link>
            <Link className="hover:text-[#1a1252] transition-colors" href="/lawyers">Find Lawyers</Link>
            <a className="hover:text-[#1a1252] transition-colors" href="#">Privacy Policy</a>
            <a className="hover:text-[#1a1252] transition-colors" href="#">Terms of Service</a>
          </div>
          <div className="text-sm text-slate-400">© 2024 UniLaw Platforms Inc.</div>
        </div>
      </footer>
    </div>
  )
}
