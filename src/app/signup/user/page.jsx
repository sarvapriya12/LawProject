'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { uploadFile } from '@/lib/helpers/uploadFile'
import { ROLES } from '@/lib/constants'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_user)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_user"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

export default function UserSignupPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', gender: '', age: '',
    gmailVerified: false, phoneVerified: false, aadharVerified: false,
  })
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const set = (field) => (e) =>
    setForm(f => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!agreed) { setError('Please agree to the Terms of Service.'); return }
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data: authData, error: authError } = await supabase.auth.signUp({ email: form.email, password: form.password })
    if (authError) { setError(authError.message); setLoading(false); return }

    const userId = authData.user.id
    let photoUrl = null
    if (photo) {
      try { photoUrl = await uploadFile(photo, 'photos') } catch (err) { setError(err.message); setLoading(false); return }
    }

    await supabase.from('profiles').insert({ id: userId, role: ROLES.USER, full_name: form.fullName, gender: form.gender, photo_url: photoUrl })
    await supabase.from('user_details').insert({ id: userId, age: parseInt(form.age), aadhar_verified: form.aadharVerified, phone_verified: form.phoneVerified, gmail_verified: form.gmailVerified })
    router.push('/dashboard/user')
  }

  const inputClass = "w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition"

  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#221a7f]/10 bg-white px-6 md:px-10 lg:px-40 py-3">
        <div className="flex items-center gap-3 text-[#221a7f]">
          <Logo className="w-6 h-6" />
          <h2 className="text-xl font-black tracking-tight">UniLaw</h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden md:block text-slate-600 text-sm">Already have an account?</span>
          <Link href="/login" className="text-[#221a7f] font-semibold text-sm hover:underline">Log in</Link>
        </div>
      </header>

      <main className="flex flex-1 justify-center py-8 md:py-12 px-4 md:px-10">
        <div className="flex flex-col max-w-[800px] w-full">

          {/* Title */}
          <div className="flex flex-col gap-3 mb-8">
            <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">Create Your Account</h1>
            <p className="text-slate-600 text-lg">Find and connect with verified legal professionals across India.</p>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-2 mb-8">
            {[{ n: 1, label: 'Personal Details' }, { n: 2, label: 'Verification' }, { n: 3, label: 'Confirm' }].map(({ n, label }, i) => (
              <div key={n} className="flex items-center gap-2">
                {i > 0 && <div className="h-px w-8 bg-slate-300" />}
                <div className={`flex items-center gap-2 ${step >= n ? 'text-[#221a7f]' : 'text-slate-400'}`}>
                  <span className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${step >= n ? 'bg-[#221a7f] text-white' : 'border-2 border-slate-300'}`}>{n}</span>
                  <span className="font-semibold whitespace-nowrap hidden sm:block">{label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Form Card */}
          <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-[#221a7f]/10">
            <form onSubmit={handleSubmit} className="flex flex-col gap-8">

              {/* Personal Info */}
              <section>
                <h2 className="text-slate-900 text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#221a7f]">person</span>
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-slate-700 text-sm font-medium">Full Name</label>
                    <input required value={form.fullName} onChange={set('fullName')} className={inputClass} placeholder="e.g. Priya Sharma" type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Email Address</label>
                    <input required value={form.email} onChange={set('email')} className={inputClass} placeholder="you@example.com" type="email" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Password</label>
                    <input required minLength={6} value={form.password} onChange={set('password')} className={inputClass} placeholder="Min. 6 characters" type="password" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Gender</label>
                    <select required value={form.gender} onChange={set('gender')} className={inputClass}>
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Age</label>
                    <input required min={18} max={100} value={form.age} onChange={set('age')} className={inputClass} placeholder="e.g. 28" type="number" />
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Photo Upload */}
              <section>
                <h2 className="text-slate-900 text-xl font-bold mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#221a7f]">upload_file</span>
                  Profile Photo
                </h2>
                <p className="text-slate-500 text-sm mb-6">Optional — upload a clear photo for your profile.</p>
                <label className="border-2 border-dashed border-slate-300 rounded-xl p-10 flex flex-col items-center justify-center bg-slate-50 hover:bg-[#221a7f]/5 cursor-pointer transition-colors">
                  <span className="material-symbols-outlined text-[#221a7f] text-4xl mb-3">cloud_upload</span>
                  <p className="text-slate-900 font-medium">{photo ? photo.name : 'Click to upload or drag and drop'}</p>
                  <p className="text-slate-500 text-xs mt-1">JPG or PNG (max. 5MB)</p>
                  <input className="hidden" type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} />
                </label>
              </section>

              <hr className="border-slate-100" />

              {/* Verifications */}
              <section>
                <h2 className="text-slate-900 text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#221a7f]">verified</span>
                  Verifications
                </h2>
                <div className="space-y-4">
                  {[
                    { key: 'gmailVerified', label: 'Gmail Verified', desc: 'Confirm your Google account is linked' },
                    { key: 'phoneVerified', label: 'Phone Verified', desc: 'Your mobile number has been confirmed' },
                    { key: 'aadharVerified', label: 'Aadhaar Verified', desc: 'Government ID verification complete' },
                  ].map(({ key, label, desc }) => (
                    <label key={key} className="flex items-start gap-4 p-4 border border-slate-200 rounded-lg cursor-pointer hover:border-[#221a7f]/30 transition-colors">
                      <input type="checkbox" checked={form[key]} onChange={set(key)} className="mt-0.5 w-5 h-5 rounded accent-[#221a7f]" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </section>

              {/* Footer */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="rounded w-5 h-5 accent-[#221a7f]" />
                  <span className="text-slate-600 text-sm">I agree to the <a className="text-[#221a7f] hover:underline" href="#">Terms of Service</a></span>
                </label>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={loading} className="w-full md:w-auto px-10 py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20">
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">Are you a lawyer? <Link href="/signup/lawyer" className="text-[#221a7f] font-semibold hover:underline">Register as a Professional →</Link></p>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 px-6 lg:px-40 py-8 mt-8">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-60">
            <Logo className="w-4 h-4 text-slate-800" />
            <span className="text-sm font-bold">UniLaw © 2024</span>
          </div>
          <div className="flex gap-8 text-sm text-slate-500">
            <a className="hover:text-[#221a7f]" href="#">Help Center</a>
            <a className="hover:text-[#221a7f]" href="#">Privacy Policy</a>
            <a className="hover:text-[#221a7f]" href="#">Cookie Settings</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
