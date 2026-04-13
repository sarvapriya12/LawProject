import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/lib/constants'

export function useRequests() {
  const { user, profile } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user || !profile) return
    fetchRequests()
  }, [user, profile])

  async function fetchRequests() {
    setLoading(true)
    const supabase = createClient()

    let query = supabase.from('requests').select(`
      *,
      profiles!requests_user_id_fkey (full_name, photo_url),
      lawyer:profiles!requests_lawyer_id_fkey (full_name, photo_url)
    `)

    if (profile.role === ROLES.USER) {
      query = query.eq('user_id', user.id)
    } else if (profile.role === ROLES.LAWYER) {
      query = query.eq('lawyer_id', user.id)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setRequests(data || [])
    setLoading(false)
  }

  async function updateRequestStatus(requestId, status) {
    const supabase = createClient()
    const { error } = await supabase
      .from('requests')
      .update({ status })
      .eq('id', requestId)
    if (!error) fetchRequests()
  }

  return { requests, loading, error, updateRequestStatus, refetch: fetchRequests }
}
