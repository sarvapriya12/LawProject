'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthContext'
import { uploadFile } from '@/lib/helpers/uploadFile'
import { getSignedUrl } from '@/lib/helpers/getSignedUrl'

const IC = 'w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1252] focus:border-[#1a1252] transition'

export default function UserProfilePage() {
  const { user, profile: authProfile } = useAuth()
  const [profile, setProfile]     = useState(null)
  const [details, setDetails]     = useState(null)
  const [form, setForm]           = useState({ full_name: '', gender: '' })
  const [photo, setPhoto]         = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [tab, setTab]             = useState('personal')
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [success, setSuccess]     = useState(false)
  const [error, setError]         = useState('')
  const fileRef = useRef()

  useEffect(() => { if (user) fetchProfile() }, [user])

  async function fetchProfile() {
    const sb = createClient()
    const { data: p } = await sb.from('profiles').select('*').eq('id', user.id).single()
    const { data: d } = await sb.from('user_details').select('*').eq('id', user.id).single()
    setProfile(p); setDetails(d)
    setForm({ full_name: p?.full_name || '', gender: p?.gender || '' })
    if (p?.photo_url) {
      try {
        if (p.photo_url.startsWith('http')) setAvatarUrl(p.photo_url)
        else setAvatarUrl(await getSignedUrl(p.photo_url))
      } catch (_) { setAvatarUrl(null) }
    } else {
      setAvatarUrl(null)
    }
    setLoading(false)
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Photo must be under 5MB'); return }
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
    setError('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const sb = createClient()
    let photoUrl = profile?.photo_url
    if (photo) {
      try { photoUrl = await uploadFile(photo, 'photos') }
      catch (err) { setError(err.message); setSaving(false); return }
    }
    const { error: err } = await sb.from('profiles')
      .update({ full_name: form.full_name, gender: form.gender, photo_url: photoUrl })
      .eq('id', user.id)
    setSaving(false)
    if (err) { setError(err.message); return }
    setSuccess(true); setPhoto(null)
    await fetchProfile()
    setTimeout(() => setSuccess(false), 3000)
  }

  const avatarSrc = photoPreview || avatarUrl

  if (loading) return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 bg-slate-200 rounded w-1/3" />
      <div className="h-48 bg-white rounded-2xl" />
    </div>
  )

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your personal information and account settings.</p>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 border-b border-slate-200">
        {[['personal', 'person', 'Personal Info'], ['verify', 'verified', 'Verifications'], ['security', 'lock', 'Security']].map(([key, icon, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === key ? 'border-[#1a1252] text-[#1a1252]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <span className="material-symbols-outlined text-sm">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {tab === 'personal' && (
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          {/* Photo card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-[#1a1252]/8 border-2 border-[#1a1252]/15 overflow-hidden flex items-center justify-center">
                {avatarSrc
                  ? <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                  : <span className="material-symbols-outlined text-[#1a1252] opacity-40" style={{ fontSize: '48px' }}>account_circle</span>}
              </div>
              {/* Quick edit overlay */}
              <button type="button" onClick={() => fileRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#1a1252] text-white flex items-center justify-center shadow-md hover:bg-[#130e3d] transition-colors">
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>edit</span>
              </button>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-black text-slate-900 text-xl">{profile?.full_name || 'Your Name'}</h3>
              <p className="text-slate-500 text-sm capitalize mt-0.5">{profile?.role} · {user?.email}</p>
              <div className="flex flex-col sm:flex-row gap-2 mt-4">
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-[#1a1252] text-[#1a1252] font-bold rounded-xl text-sm hover:bg-[#1a1252] hover:text-white transition-all">
                  <span className="material-symbols-outlined text-sm">upload</span>
                  {photo ? 'Change Photo' : 'Upload Photo'}
                </button>
                {(avatarSrc) && (
                  <button type="button" onClick={() => { setPhoto(null); setPhotoPreview(null) }}
                    className="flex items-center gap-1.5 px-4 py-2 text-slate-500 font-semibold rounded-xl text-sm hover:bg-slate-100 transition-all">
                    <span className="material-symbols-outlined text-sm">delete</span>
                    Remove
                  </button>
                )}
              </div>
              {photo && <p className="text-xs text-[#1a1252] mt-2 font-medium">✓ {photo.name} selected</p>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          </div>

          {/* Form fields */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2 text-base">
              <span className="material-symbols-outlined text-[#1a1252] text-lg">person</span>
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Full Name</label>
                <input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} className={IC} placeholder="Your full name" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Gender</label>
                <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))} className={IC}>
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Email Address</label>
                <input value={user?.email || ''} disabled className={`${IC} bg-slate-50 text-slate-400 cursor-not-allowed`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Age</label>
                <input value={details?.age || 'Not provided'} disabled className={`${IC} bg-slate-50 text-slate-400 cursor-not-allowed`} />
              </div>
            </div>
          </div>

          {/* Save bar */}
          <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 px-6 py-4">
            {success && (
              <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-sm font-semibold">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Profile updated successfully!
              </div>
            )}
            {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
            {!success && !error && <p className="text-xs text-slate-400">Changes are saved to your account.</p>}
            <button type="submit" disabled={saving}
              className="px-8 py-2.5 bg-[#1a1252] text-white font-bold rounded-xl text-sm hover:bg-[#130e3d] disabled:opacity-60 transition-all shadow-md shadow-[#1a1252]/15">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {tab === 'verify' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2 text-base">
            <span className="material-symbols-outlined text-[#1a1252]">verified</span>
            Verification Status
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { key: 'gmail_verified', label: 'Gmail', icon: 'mail', desc: 'Verify your email address' },
              { key: 'phone_verified', label: 'Phone', icon: 'phone', desc: 'Verify your mobile number' },
              { key: 'aadhar_verified', label: 'Aadhaar', icon: 'badge', desc: 'Verify your identity' },
            ].map(({ key, label, icon, desc }) => {
              const verified = details?.[key]
              return (
                <div key={key} className={`rounded-xl border p-4 ${verified ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`material-symbols-outlined ${verified ? 'text-green-600' : 'text-slate-400'}`}>{icon}</span>
                    <span className="font-bold text-slate-800 text-sm">{label}</span>
                    {verified && <span className="ml-auto text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">✓ Verified</span>}
                  </div>
                  <p className="text-xs text-slate-500">{desc}</p>
                  {!verified && (
                    <button className="mt-3 text-xs font-bold text-[#1a1252] hover:underline">
                      Verify Now →
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <p className="text-xs text-slate-400 mt-5">Verified accounts get priority access and build trust with lawyers on the platform.</p>
        </div>
      )}

      {tab === 'security' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2 text-base">
            <span className="material-symbols-outlined text-[#1a1252]">lock</span>
            Account Security
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-slate-400">password</span>
                <div>
                  <p className="text-sm font-bold text-slate-800">Password</p>
                  <p className="text-xs text-slate-400">Last changed: not available</p>
                </div>
              </div>
              <button className="text-sm font-bold text-[#1a1252] px-4 py-2 border-2 border-[#1a1252] rounded-lg hover:bg-[#1a1252] hover:text-white transition-all">
                Change
              </button>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-slate-400">devices</span>
                <div>
                  <p className="text-sm font-bold text-slate-800">Active Sessions</p>
                  <p className="text-xs text-slate-400">Manage devices where you're logged in</p>
                </div>
              </div>
              <button className="text-sm font-semibold text-red-500 px-4 py-2 border border-red-200 rounded-lg hover:bg-red-50 transition-all">
                Sign Out All
              </button>
            </div>
            <div className="flex items-center gap-3 p-4 bg-[#1a1252]/5 rounded-xl border border-[#1a1252]/10">
              <span className="material-symbols-outlined text-[#1a1252]">shield</span>
              <p className="text-xs text-slate-600">Your account is protected by Supabase enterprise-grade security and encrypted at rest.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
