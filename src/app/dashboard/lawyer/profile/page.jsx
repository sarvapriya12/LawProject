'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthContext'
import { uploadFile } from '@/lib/helpers/uploadFile'
import { getSignedUrl } from '@/lib/helpers/getSignedUrl'
import { CITIES } from '@/lib/constants'

const IC = 'w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1252] focus:border-[#1a1252] transition'

export default function LawyerProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [details, setDetails] = useState(null)
  const [form, setForm] = useState({ full_name: '', gender: '', experience: '', minimum_fee: '', location: '', description: '' })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [certUrl, setCertUrl] = useState(null)
  const [tab, setTab] = useState('personal')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()
  const isDev = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

  useEffect(() => { if (user) fetchProfile() }, [user])

  async function fetchProfile() {
    const sb = createClient()
    const { data: p } = await sb.from('profiles').select('*').eq('id', user.id).single()
    const { data: d } = await sb.from('lawyer_details').select('*').eq('id', user.id).single()
    setProfile(p); setDetails(d)
    setForm({ full_name: p?.full_name || '', gender: p?.gender || '', experience: d?.experience || '', minimum_fee: d?.minimum_fee || '', location: d?.location || '', description: d?.description || '' })
    if (p?.photo_url) {
      try {
        if (p.photo_url.startsWith('http')) setAvatarUrl(p.photo_url)
        else setAvatarUrl(await getSignedUrl(p.photo_url))
      } catch (_) { setAvatarUrl(null) }
    } else {
      setAvatarUrl(null)
    }
    if (d?.certificate_url) { try { setCertUrl(await getSignedUrl(d.certificate_url)) } catch (_) {} }
    setLoading(false)
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Photo must be under 5MB'); return }
    setPhoto(file); setPhotoPreview(URL.createObjectURL(file)); setError('')
  }

  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess(false)
    const sb = createClient()
    let photoUrl = profile?.photo_url
    if (photo) { try { photoUrl = await uploadFile(photo, 'photos') } catch (err) { setError(err.message); setSaving(false); return } }
    await sb.from('profiles').update({ full_name: form.full_name, gender: form.gender, photo_url: photoUrl }).eq('id', user.id)
    const { error: err } = await sb.from('lawyer_details').update({
      experience: parseInt(form.experience) || 0,
      minimum_fee: parseFloat(form.minimum_fee) || 0,
      location: form.location,
      description: form.description,
    }).eq('id', user.id)
    setSaving(false)
    if (err) { setError(err.message); return }
    setSuccess(true); setPhoto(null)
    await fetchProfile()
    setTimeout(() => setSuccess(false), 3000)
  }

  const handleDevVerify = async () => {
    const sb = createClient()
    const { error } = await sb.from('lawyer_details').update({ verified: true }).eq('id', user.id)
    if (!error) await fetchProfile()
    else setError('Could not self-verify. Check RLS policies.')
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
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Profile</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your lawyer profile and practice information.</p>
        </div>
        {details?.verified ? (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-xl text-sm font-bold text-green-700">
            <span className="material-symbols-outlined text-base">verified</span>
            Verified Lawyer
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-sm font-bold text-amber-700">
            <span className="material-symbols-outlined text-base">pending</span>
            Verification Pending
          </div>
        )}
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 border-b border-slate-200">
        {[['personal', 'person', 'Personal Info'], ['practice', 'business_center', 'Practice Details'], ['documents', 'description', 'Documents']].map(([key, icon, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === key ? 'border-[#1a1252] text-[#1a1252]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <span className="material-symbols-outlined text-sm">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {(tab === 'personal' || tab === 'practice') && (
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          {/* Photo */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-[#1a1252]/8 border-2 border-[#1a1252]/15 overflow-hidden flex items-center justify-center">
                {avatarSrc
                  ? <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                  : <span className="material-symbols-outlined text-[#1a1252] opacity-40" style={{ fontSize: '48px' }}>account_circle</span>}
              </div>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#1a1252] text-white flex items-center justify-center shadow-md hover:bg-[#130e3d] transition-colors">
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>edit</span>
              </button>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-black text-slate-900 text-xl">{profile?.full_name || 'Your Name'}</h3>
              <p className="text-slate-500 text-sm mt-0.5">Lawyer · {user?.email}</p>
              <div className="flex flex-col sm:flex-row gap-2 mt-4">
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-[#1a1252] text-[#1a1252] font-bold rounded-xl text-sm hover:bg-[#1a1252] hover:text-white transition-all">
                  <span className="material-symbols-outlined text-sm">upload</span>
                  {photo ? 'Change Photo' : 'Upload Photo'}
                </button>
              </div>
              {photo && <p className="text-xs text-[#1a1252] mt-2 font-medium">✓ {photo.name} selected</p>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          </div>

          {tab === 'personal' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2 text-base">
                <span className="material-symbols-outlined text-[#1a1252]">person</span>Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Full Name</label>
                  <input value={form.full_name} onChange={set('full_name')} className={IC} placeholder="Your full name" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Gender</label>
                  <select value={form.gender} onChange={set('gender')} className={IC}>
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Email</label>
                  <input value={user?.email || ''} disabled className={`${IC} bg-slate-50 text-slate-400`} />
                </div>
              </div>
            </div>
          )}

          {tab === 'practice' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2 text-base">
                <span className="material-symbols-outlined text-[#1a1252]">business_center</span>Practice Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Experience (years)</label>
                  <input type="number" min="0" max="60" value={form.experience} onChange={set('experience')} className={IC} placeholder="Years of experience" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Minimum Fee (₹)</label>
                  <input type="number" min="0" value={form.minimum_fee} onChange={set('minimum_fee')} className={IC} placeholder="Minimum consultation fee" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">City / Location</label>
                  <select value={form.location} onChange={set('location')} className={IC}>
                    <option value="">Select City</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Professional Bio</label>
                  <textarea value={form.description} onChange={set('description')} rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1252] focus:border-[#1a1252] transition resize-none"
                    placeholder="Describe your expertise, specializations, and experience..." />
                </div>
              </div>
              {isDev && !details?.verified && (
                <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <p className="text-xs font-bold text-amber-700 mb-2">⚠️ Dev Mode — Self-Verify</p>
                  <button type="button" onClick={handleDevVerify}
                    className="text-xs font-bold px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-all">
                    Mark as Verified (Dev Only)
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 px-6 py-4">
            {success && (
              <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-sm font-semibold">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Profile updated!
              </div>
            )}
            {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
            {!success && !error && <p className="text-xs text-slate-400">Changes saved to your profile.</p>}
            <button type="submit" disabled={saving}
              className="px-8 py-2.5 bg-[#1a1252] text-white font-bold rounded-xl text-sm hover:bg-[#130e3d] disabled:opacity-60 transition-all shadow-md">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {tab === 'documents' && (
        <div className="flex flex-col gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2 text-base">
              <span className="material-symbols-outlined text-[#1a1252]">description</span>Bar Council Certificate
            </h2>
            {certUrl ? (
              <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                <span className="material-symbols-outlined text-green-600">check_circle</span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-green-800">Certificate Uploaded</p>
                  <p className="text-xs text-green-600 mt-0.5">Your Bar Council certificate is on file.</p>
                </div>
                <a href={certUrl} target="_blank" rel="noopener noreferrer"
                  className="text-sm font-bold text-[#1a1252] px-4 py-2 border-2 border-[#1a1252] rounded-xl hover:bg-[#1a1252] hover:text-white transition-all">
                  View
                </a>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-200 rounded-xl text-center">
                <span className="material-symbols-outlined text-slate-300 mb-3" style={{ fontSize: '48px' }}>upload_file</span>
                <p className="text-sm font-bold text-slate-600 mb-1">No certificate uploaded yet</p>
                <p className="text-xs text-slate-400">Upload via the signup process or contact support.</p>
              </div>
            )}
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-base">
              <span className="material-symbols-outlined text-[#1a1252]">verified</span>Verification Status
            </h2>
            <div className={`flex items-center gap-3 p-4 rounded-xl border ${details?.verified ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
              <span className={`material-symbols-outlined ${details?.verified ? 'text-green-600' : 'text-amber-600'}`}>
                {details?.verified ? 'verified' : 'pending'}
              </span>
              <div>
                <p className={`text-sm font-bold ${details?.verified ? 'text-green-800' : 'text-amber-800'}`}>
                  {details?.verified ? 'Your profile is verified' : 'Verification under review'}
                </p>
                <p className={`text-xs mt-0.5 ${details?.verified ? 'text-green-600' : 'text-amber-600'}`}>
                  {details?.verified ? 'You appear in the lawyers marketplace.' : 'Admin will review your credentials shortly.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
