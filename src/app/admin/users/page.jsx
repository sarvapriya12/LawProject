'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getSignedUrl } from '@/lib/helpers/getSignedUrl'

export default function AdminUsersPage() {
  const supabase = createClient()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, gender, photo_url, created_at, user_details(age, gmail_verified, phone_verified, aadhar_verified)')
      .eq('role', 'user')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = users.filter(u =>
    !search || u.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  const VerifiedBadge = ({ verified, label }) => (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${verified ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-400'}`}>
      <span className="material-symbols-outlined" style={{ fontSize: '12px', fontVariationSettings: verified ? "'FILL' 1" : "'FILL' 0" }}>
        {verified ? 'check_circle' : 'radio_button_unchecked'}
      </span>
      {label}
    </span>
  )

  async function openDocument(filePath, label) {
    if (!filePath) {
      setToast({ type: 'error', msg: `No ${label} uploaded.` })
      setTimeout(() => setToast(null), 2500)
      return
    }

    try {
      const documentUrl = filePath.startsWith('http')
        ? filePath
        : await getSignedUrl(filePath, 120)

      window.open(documentUrl, '_blank', 'noopener,noreferrer')
    } catch {
      setToast({ type: 'error', msg: `Could not open ${label}.` })
      setTimeout(() => setToast(null), 2500)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            {toast.type === 'error' ? 'error' : 'check_circle'}
          </span>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Users</h1>
          <p className="text-slate-500 mt-1 font-medium">All registered clients on the platform</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-center">
          <p className="text-2xl font-black text-[#221a7f]">{users.length}</p>
          <p className="text-xs font-semibold text-slate-500">Total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 max-w-sm">
        <span className="material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>search</span>
        <input
          type="text"
          placeholder="Search users by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 text-sm outline-none text-slate-700 placeholder-slate-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex flex-col gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-3">group</span>
            <p className="font-bold text-slate-600">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="text-left">User</th>
                  <th className="text-left">Gender</th>
                  <th className="text-left">Age</th>
                  <th className="text-left">Verifications</th>
                  <th className="text-left">Joined</th>
                  <th className="text-left">Documents</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(user => {
                  const d = user.user_details?.[0]
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#221a7f12' }}>
                            <span className="material-symbols-outlined text-[#221a7f]" style={{ fontSize: '18px' }}>person</span>
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{user.full_name}</p>
                            <p className="text-xs text-slate-400">{user.id.slice(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-slate-600 capitalize">{user.gender || '—'}</td>
                      <td className="text-slate-600">{d?.age ? `${d.age} yrs` : '—'}</td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          <VerifiedBadge verified={d?.gmail_verified} label="Gmail" />
                          <VerifiedBadge verified={d?.phone_verified} label="Phone" />
                          <VerifiedBadge verified={d?.aadhar_verified} label="Aadhar" />
                        </div>
                      </td>
                      <td className="text-slate-500 text-xs">
                        {new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <button
                          onClick={() => openDocument(user.photo_url, 'profile photo')}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200 text-slate-600 hover:border-[#221a7f]/30 hover:text-[#221a7f] transition-all"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>image</span>
                          Profile Photo
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 text-right font-medium">
        Showing {filtered.length} of {users.length} users
      </p>
    </div>
  )
}
