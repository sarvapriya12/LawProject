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
    fullName: '',
    email: '',
    password: '',
    gender: '',
    age: '',
    phone: '',
    aadhaarNumber: '',
  })
  const [preparedUserId, setPreparedUserId] = useState(null)
  const [emailLinkSent, setEmailLinkSent] = useState(false)
  const [phoneOtpSessionId, setPhoneOtpSessionId] = useState('')
  const [phoneOtpValue, setPhoneOtpValue] = useState('')
  const [phoneOtpSent, setPhoneOtpSent] = useState(false)
  const [phoneVerified, setPhoneVerified] = useState(false)
  const [otpDevHint, setOtpDevHint] = useState('')
  const [aadhaarVerified, setAadhaarVerified] = useState(false)
  const [normalizedAadhaar, setNormalizedAadhaar] = useState('')
  const [aadhaarMessage, setAadhaarMessage] = useState('')
  const [photo, setPhoto] = useState(null)
  const [info, setInfo] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const inputClass = 'w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#221a7f] focus:border-[#221a7f] transition'

  const steps = [
    { n: 1, label: 'Personal Details' },
    { n: 2, label: 'Verification' },
    { n: 3, label: 'Confirm' },
  ]

  const canMoveToVerification =
    form.fullName.trim() &&
    form.email.trim() &&
    form.password.trim().length >= 6 &&
    form.gender &&
    Number(form.age) >= 18 &&
    form.phone.trim() &&
    form.aadhaarNumber.trim()

  async function prepareEmailVerification() {
    if (preparedUserId) {
      setEmailLinkSent(true)
      setInfo('Verification email link already sent.')
      return true
    }

    const supabase = createClient()
    const redirectTo = `${window.location.origin}/auth/confirm?next=/dashboard/user`

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { emailRedirectTo: redirectTo },
    })

    if (authError) {
      setError(authError.message)
      return false
    }

    const userId = authData?.user?.id
    if (!userId) {
      setError('Could not initialize your account. Please try again.')
      return false
    }

    setPreparedUserId(userId)
    setEmailLinkSent(true)
    setInfo('Gmail verification link sent. Please check your inbox.')
    return true
  }

  async function sendPhoneOtp() {
    setError('')
    setInfo('')

    const response = await fetch('/api/verification/phone-otp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'send', phone: form.phone }),
    })

    const data = await response.json()
    if (!response.ok) {
      setError(data?.error || 'Could not send OTP.')
      return false
    }

    setPhoneOtpSessionId(data.sessionId)
    setPhoneOtpSent(true)
    setPhoneVerified(false)
    setPhoneOtpValue('')
    setOtpDevHint(data.devOtp ? `Dev OTP: ${data.devOtp}` : '')
    setInfo('OTP sent to your phone (mock SMS mode).')
    return true
  }

  async function verifyPhoneOtp() {
    setError('')
    setInfo('')

    if (!phoneOtpSessionId) {
      setError('Please send OTP first.')
      return false
    }

    if (!phoneOtpValue.trim()) {
      setError('Please enter the OTP.')
      return false
    }

    const response = await fetch('/api/verification/phone-otp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action: 'verify',
        phone: form.phone,
        sessionId: phoneOtpSessionId,
        otp: phoneOtpValue,
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      setError(data?.error || 'OTP verification failed.')
      return false
    }

    setPhoneVerified(true)
    setInfo('Phone number verified successfully.')
    return true
  }

  async function verifyAadhaar() {
    setError('')
    setInfo('')

    const response = await fetch('/api/verification/aadhaar', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        aadhaarNumber: form.aadhaarNumber,
        fullName: form.fullName,
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      setAadhaarVerified(false)
      setAadhaarMessage(data?.error || 'Aadhaar verification failed.')
      return false
    }

    if (!data.isValid) {
      setAadhaarVerified(false)
      setAadhaarMessage(data.reason || 'Aadhaar verification failed.')
      return false
    }

    setAadhaarVerified(true)
    setNormalizedAadhaar(data.normalized)
    setAadhaarMessage(data.reason || 'Aadhaar validated successfully.')
    return true
  }

  async function handleSendVerificationBundle() {
    setLoading(true)
    setError('')
    setInfo('')

    try {
      const emailPrepared = await prepareEmailVerification()
      if (!emailPrepared) {
        setLoading(false)
        return
      }

      await sendPhoneOtp()
      await verifyAadhaar()
    } finally {
      setLoading(false)
    }
  }

  function goToVerification() {
    setError('')
    setInfo('')

    if (!canMoveToVerification) {
      setError('Please complete all personal details before continuing.')
      return
    }

    setStep(2)
  }

  function goToConfirm() {
    setError('')
    setInfo('')

    if (!emailLinkSent || !phoneVerified || !aadhaarVerified) {
      setError('Complete Gmail link setup, phone OTP verification, and Aadhaar validation first.')
      return
    }

    setStep(3)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (step !== 3) return
    if (!preparedUserId) {
      setError('Please complete verification setup first.')
      return
    }
    if (!emailLinkSent || !phoneVerified || !aadhaarVerified) {
      setError('Please finish all verification checks before confirming.')
      return
    }
    if (!agreed) {
      setError('Please agree to the Terms of Service.')
      return
    }

    setLoading(true)
    setError('')
    setInfo('')

    const supabase = createClient()
    const userId = preparedUserId
    let photoUrl = null

    if (photo) {
      try {
        photoUrl = await uploadFile(photo, 'photos')
      } catch {
        // If upload fails due missing session, allow account completion and let user upload later in profile.
        setInfo('Account created. Profile photo can be uploaded later from your dashboard profile settings.')
      }
    }

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      role: ROLES.USER,
      full_name: form.fullName,
      gender: form.gender,
      photo_url: photoUrl,
    }, { onConflict: 'id' })

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    const userDetailsPayload = {
      id: userId,
      age: parseInt(form.age, 10),
      aadhar_verified: true,
      phone_verified: true,
      gmail_verified: true,
      phone_number: form.phone,
      aadhar_number: normalizedAadhaar || form.aadhaarNumber.replace(/\D/g, ''),
      gmail_verified_at: new Date().toISOString(),
      phone_verified_at: new Date().toISOString(),
      aadhar_verified_at: new Date().toISOString(),
    }

    let { error: userDetailsError } = await supabase
      .from('user_details')
      .upsert(userDetailsPayload, { onConflict: 'id' })

    if (
      userDetailsError && (
        /column .* does not exist/i.test(userDetailsError.message) ||
        /could not find the .* column/i.test(userDetailsError.message)
      )
    ) {
      const fallbackPayload = {
        id: userId,
        age: parseInt(form.age, 10),
        aadhar_verified: true,
        phone_verified: true,
        gmail_verified: true,
      }

      const fallbackResult = await supabase
        .from('user_details')
        .upsert(fallbackPayload, { onConflict: 'id' })

      userDetailsError = fallbackResult.error
    }

    setLoading(false)

    if (userDetailsError) {
      setError(userDetailsError.message)
      return
    }

    router.push('/login?next=/dashboard/user')
  }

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
            {steps.map(({ n, label }, i) => (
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

              {step === 1 && (
                <>
                  <section>
                    <h2 className="text-slate-900 text-xl font-bold mb-6 flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#221a7f]">person</span>
                      Personal Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2 md:col-span-2">
                        <label className="text-slate-700 text-sm font-medium">Full Name</label>
                        <input value={form.fullName} onChange={set('fullName')} className={inputClass} placeholder="e.g. Priya Sharma" type="text" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-slate-700 text-sm font-medium">Email Address</label>
                        <input value={form.email} onChange={set('email')} className={inputClass} placeholder="you@example.com" type="email" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-slate-700 text-sm font-medium">Password</label>
                        <input minLength={6} value={form.password} onChange={set('password')} className={inputClass} placeholder="Min. 6 characters" type="password" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-slate-700 text-sm font-medium">Gender</label>
                        <select value={form.gender} onChange={set('gender')} className={inputClass}>
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-slate-700 text-sm font-medium">Age</label>
                        <input min={18} max={100} value={form.age} onChange={set('age')} className={inputClass} placeholder="e.g. 28" type="number" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-slate-700 text-sm font-medium">Phone Number</label>
                        <input value={form.phone} onChange={set('phone')} className={inputClass} placeholder="e.g. 9876543210" type="tel" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-slate-700 text-sm font-medium">Aadhaar Number</label>
                        <input value={form.aadhaarNumber} onChange={set('aadhaarNumber')} className={inputClass} placeholder="12-digit Aadhaar" type="text" />
                      </div>
                    </div>
                  </section>

                  <hr className="border-slate-100" />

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

                  <div className="flex justify-end">
                    <button type="button" onClick={goToVerification}
                      className="px-8 py-3 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all">
                      Continue to Verification
                    </button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <section>
                    <h2 className="text-slate-900 text-xl font-bold mb-6 flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#221a7f]">verified</span>
                      Verification Stage
                    </h2>

                    <div className="space-y-4">
                      <div className={`p-4 rounded-lg border ${emailLinkSent ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-white'}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">Gmail Verification Link</p>
                            <p className="text-xs text-slate-500 mt-0.5">Send account verification link to your email.</p>
                          </div>
                          <button type="button" onClick={prepareEmailVerification}
                            className="px-4 py-2 text-xs font-bold rounded-lg border border-[#221a7f]/30 text-[#221a7f] hover:bg-[#221a7f]/5 transition-all">
                            {emailLinkSent ? 'Resend Link' : 'Send Link'}
                          </button>
                        </div>
                      </div>

                      <div className={`p-4 rounded-lg border ${phoneVerified ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-white'}`}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">Phone Verification (Mock SMS + OTP)</p>
                            <p className="text-xs text-slate-500 mt-0.5">No real SMS is sent yet. This flow is ready for live SMS provider integration.</p>
                          </div>
                          <button type="button" onClick={sendPhoneOtp}
                            className="px-4 py-2 text-xs font-bold rounded-lg border border-[#221a7f]/30 text-[#221a7f] hover:bg-[#221a7f]/5 transition-all">
                            {phoneOtpSent ? 'Resend OTP' : 'Send OTP'}
                          </button>
                        </div>

                        {phoneOtpSent && (
                          <div className="mt-4 flex flex-col sm:flex-row gap-2 sm:items-center">
                            <input
                              value={phoneOtpValue}
                              onChange={(e) => setPhoneOtpValue(e.target.value)}
                              className={`${inputClass} sm:max-w-[220px]`}
                              placeholder="Enter 6-digit OTP"
                              type="text"
                            />
                            <button type="button" onClick={verifyPhoneOtp}
                              className="px-4 py-3 text-xs font-bold rounded-lg bg-[#221a7f] text-white hover:bg-[#221a7f]/90 transition-all">
                              Verify OTP
                            </button>
                          </div>
                        )}

                        {otpDevHint && (
                          <p className="text-xs text-slate-500 mt-2">{otpDevHint}</p>
                        )}
                      </div>

                      <div className={`p-4 rounded-lg border ${aadhaarVerified ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-white'}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">Aadhaar Verification</p>
                            <p className="text-xs text-slate-500 mt-0.5">Checks Aadhaar format and checksum now, and contains production provider integration path.</p>
                          </div>
                          <button type="button" onClick={verifyAadhaar}
                            className="px-4 py-2 text-xs font-bold rounded-lg border border-[#221a7f]/30 text-[#221a7f] hover:bg-[#221a7f]/5 transition-all">
                            Validate Aadhaar
                          </button>
                        </div>

                        {aadhaarMessage && (
                          <p className={`text-xs mt-2 ${aadhaarVerified ? 'text-green-700' : 'text-amber-700'}`}>{aadhaarMessage}</p>
                        )}
                      </div>
                    </div>
                  </section>

                  <div className="flex flex-col sm:flex-row justify-between gap-3">
                    <button type="button" onClick={() => setStep(1)}
                      className="px-6 py-3 text-sm font-bold rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-all">
                      Back
                    </button>
                    <div className="flex gap-3">
                      <button type="button" onClick={handleSendVerificationBundle} disabled={loading}
                        className="px-6 py-3 text-sm font-bold rounded-lg border border-[#221a7f]/30 text-[#221a7f] hover:bg-[#221a7f]/5 transition-all disabled:opacity-60">
                        {loading ? 'Processing...' : 'Send Link + OTP'}
                      </button>
                      <button type="button" onClick={goToConfirm}
                        className="px-6 py-3 text-sm font-bold rounded-lg bg-[#221a7f] text-white hover:bg-[#221a7f]/90 transition-all">
                        Continue
                      </button>
                    </div>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <section>
                    <h2 className="text-slate-900 text-xl font-bold mb-6 flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#221a7f]">fact_check</span>
                      Confirm Registration
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="text-slate-500 text-xs uppercase tracking-wide font-bold mb-1">Full Name</p>
                        <p className="font-semibold text-slate-800">{form.fullName}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="text-slate-500 text-xs uppercase tracking-wide font-bold mb-1">Email</p>
                        <p className="font-semibold text-slate-800">{form.email}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="text-slate-500 text-xs uppercase tracking-wide font-bold mb-1">Phone</p>
                        <p className="font-semibold text-slate-800">{form.phone}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="text-slate-500 text-xs uppercase tracking-wide font-bold mb-1">Aadhaar</p>
                        <p className="font-semibold text-slate-800">{normalizedAadhaar || form.aadhaarNumber.replace(/\D/g, '')}</p>
                      </div>
                    </div>

                    <div className="mt-5 p-4 rounded-lg border border-slate-200 bg-white">
                      <div className="flex flex-wrap gap-2 text-xs font-bold">
                        <span className={`px-2 py-1 rounded-full ${emailLinkSent ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          Gmail: {emailLinkSent ? 'Link Sent' : 'Pending'}
                        </span>
                        <span className={`px-2 py-1 rounded-full ${phoneVerified ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          Phone: {phoneVerified ? 'Verified' : 'Pending'}
                        </span>
                        <span className={`px-2 py-1 rounded-full ${aadhaarVerified ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          Aadhaar: {aadhaarVerified ? 'Validated' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </section>

                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="rounded w-5 h-5 accent-[#221a7f]" />
                      <span className="text-slate-600 text-sm">I agree to the <a className="text-[#221a7f] hover:underline" href="#">Terms of Service</a></span>
                    </label>
                    <div className="flex gap-3 w-full md:w-auto">
                      <button type="button" onClick={() => setStep(2)}
                        className="w-full md:w-auto px-8 py-3 text-sm font-bold rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-all">
                        Back
                      </button>
                      <button type="submit" disabled={loading} className="w-full md:w-auto px-10 py-3 bg-[#221a7f] text-white font-bold rounded-lg hover:bg-[#221a7f]/90 transition-all shadow-lg shadow-[#221a7f]/20">
                        {loading ? 'Creating Account...' : 'Confirm & Create'}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Footer */}
              {(error || info) && (
                <div className="pt-2">
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  {info && <p className="text-sm text-green-700">{info}</p>}
                </div>
              )}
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
