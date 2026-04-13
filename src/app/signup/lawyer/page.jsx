'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { uploadFile } from '@/lib/helpers/uploadFile'
import { ROLES, CITIES } from '@/lib/constants'

const Logo = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip_law)">
      <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd" />
    </g>
    <defs><clipPath id="clip_law"><rect fill="white" height="48" width="48" /></clipPath></defs>
  </svg>
)

export default function LawyerSignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', gender: '',
    experience: '', minimumFee: '', location: '', description: '',
  })
  const [photo, setPhoto] = useState(null)
  const [certificate, setCertificate] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!certificate) { setError('Degree certificate is required.'); return }
    if (!agreed) { setError('Please agree to the Professional Terms of Service.'); return }
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data: authData, error: authError } = await supabase.auth.signUp({ email: form.email, password: form.password })
    if (authError) { setError(authError.message); setLoading(false); return }
    const userId = authData.user.id

    let photoUrl = null, certUrl = null
    try {
      if (photo) photoUrl = await uploadFile(photo, 'photos')
      certUrl = await uploadFile(certificate, 'certificates')
    } catch (err) { setError(err.message); setLoading(false); return }

    await supabase.from('profiles').insert({ id: userId, role: ROLES.LAWYER, full_name: form.fullName, gender: form.gender, photo_url: photoUrl })
    await supabase.from('lawyer_details').insert({
      id: userId, certificate_url: certUrl,
      experience: parseInt(form.experience), minimum_fee: parseFloat(form.minimumFee),
      location: form.location, description: form.description,
      verified: false, rating: 0, total_reviews: 0,
    })
    router.push('/dashboard/lawyer')
  }

  const inputClass = "w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition"

  return (
    <div className="min-h-screen bg-[#f6f6f8]" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#221a7f]/10 bg-white px-6 md:px-10 lg:px-40 py-3 sticky top-0 z-50">
        <div className="flex items-center gap-3 text-[#221a7f]">
          <Logo className="w-6 h-6" />
          <h2 className="text-xl font-black tracking-tight">UniLaw</h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden md:block text-slate-600 text-sm">Already have a profile?</span>
          <Link href="/login" className="text-[#221a7f] font-semibold text-sm hover:underline">Log in</Link>
        </div>
      </header>

      <main className="flex justify-center py-8 md:py-12 px-4 md:px-10">
        <div className="flex flex-col max-w-[800px] w-full">

          {/* Title */}
          <div className="flex flex-col gap-3 mb-8">
            <h1 className="text-slate-900 text-4xl font-black leading-tight tracking-tight">Join as a Professional</h1>
            <p className="text-slate-600 text-lg font-normal leading-normal">
              Create your profile to start providing legal counsel to clients worldwide.
            </p>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
            {[{ n: 1, label: 'Professional Details' }, { n: 2, label: 'Verification' }, { n: 3, label: 'Payment' }].map(({ n, label }, i) => (
              <div key={n} className="flex items-center gap-2">
                {i > 0 && <div className="h-px w-8 bg-slate-300" />}
                <div className={`flex items-center gap-2 ${n === 1 ? 'text-[#221a7f]' : 'text-slate-400'}`}>
                  <span className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${n === 1 ? 'bg-[#221a7f] text-white' : 'border-2 border-slate-300'}`}>{n}</span>
                  <span className="font-semibold whitespace-nowrap">{label}</span>
                </div>
              </div>
            ))}
          </div>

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
                    <label className="text-slate-700 text-sm font-medium">Full Legal Name</label>
                    <input required value={form.fullName} onChange={set('fullName')} className={inputClass} placeholder="e.g. Adv. Rahul Mehta" type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Email Address</label>
                    <input required value={form.email} onChange={set('email')} className={inputClass} placeholder="adv.rahul@lawfirm.com" type="email" />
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
                    <label className="text-slate-700 text-sm font-medium">City / Location</label>
                    <select required value={form.location} onChange={set('location')} className={inputClass}>
                      <option value="">Select City</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Professional Credentials */}
              <section>
                <h2 className="text-slate-900 text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#221a7f]">gavel</span>
                  Professional Credentials
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Years of Experience</label>
                    <input required min={0} max={60} value={form.experience} onChange={set('experience')} className={inputClass} placeholder="e.g. 5" type="number" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-slate-700 text-sm font-medium">Minimum Fee (₹)</label>
                    <input required min={0} value={form.minimumFee} onChange={set('minimumFee')} className={inputClass} placeholder="e.g. 500" type="number" />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-slate-700 text-sm font-medium">About You <span className="text-slate-400 font-normal">(optional)</span></label>
                    <textarea rows={3} value={form.description} onChange={set('description')}
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition resize-none"
                      placeholder="Specialisations, court experience, notable cases..." />
                  </div>
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* Document Uploads */}
              <section>
                <h2 className="text-slate-900 text-xl font-bold mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#221a7f]">upload_file</span>
                  Credentials Upload
                </h2>
                <p className="text-slate-500 text-sm mb-6">Upload a valid copy of your Bar Membership Certificate or License.</p>

                <div className="space-y-4">
                  {/* Certificate */}
                  <label className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-[#221a7f]/5 cursor-pointer transition-colors">
                    <span className="material-symbols-outlined text-[#221a7f] text-4xl mb-3">description</span>
                    <p className="text-slate-900 font-medium">{certificate ? certificate.name : 'Upload Degree Certificate (PDF)'}</p>
                    <p className="text-slate-500 text-xs mt-1">PDF only (max. 10MB) — Required</p>
                    <input className="hidden" type="file" accept="application/pdf" onChange={e => setCertificate(e.target.files[0])} />
                  </label>

                  {/* Profile Photo */}
                  <label className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-[#221a7f]/5 cursor-pointer transition-colors">
                    <span className="material-symbols-outlined text-[#221a7f] text-4xl mb-3">cloud_upload</span>
                    <p className="text-slate-900 font-medium">{photo ? photo.name : 'Upload Profile Photo (Optional)'}</p>
                    <p className="text-slate-500 text-xs mt-1">JPG or PNG (max. 5MB)</p>
                    <input className="hidden" type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} />
                  </label>
                </div>

                <div className="mt-4 flex items-start gap-3 p-4 bg-[#221a7f]/5 rounded-lg border border-[#221a7f]/20">
                  <span className="material-symbols-outlined text-[#221a7f] text-xl mt-0.5">info</span>
                  <p className="text-slate-700 text-xs leading-relaxed">
                    Your documents are encrypted and handled securely. Verification usually takes 24–48 business hours. Your profile will only appear publicly after admin approval.
                  </p>
                </div>
              </section>

              {/* Footer Actions */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-6 border-t border-slate-100">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="rounded w-5 h-5 accent-[#221a7f]" />
                  <span className="text-slate-600 text-sm">I agree to the <a className="text-[#221a7f] hover:underline" href="#">Professional Terms of Service</a></span>
                </label>
                <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <button type="submit" disabled={loading} className="w-full md:w-auto px-10 py-4 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20">
                    {loading ? 'Submitting...' : 'Complete Profile'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Trust Footer */}
          <div className="mt-12 text-center">
            <p className="text-slate-500 text-sm mb-2">Trusted by over 5,000 legal professionals from top firms</p>
            <p className="text-slate-500 text-sm">Already registered? <Link href="/login" className="text-[#221a7f] font-semibold hover:underline">Sign in</Link></p>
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
