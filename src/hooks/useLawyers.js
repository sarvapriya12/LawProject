'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useLawyers(filters = {}) {
  const [lawyers, setLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchLawyers = useCallback(async () => {
    setLoading(true)
    setError(null)

    const supabase = createClient()

    // ✅ Correct join (auto-detect relationship)
    let query = supabase
      .from('lawyer_details')
      .select(`
        id,
        experience,
        minimum_fee,
        location,
        description,
        rating,
        total_reviews,
        verified,
        certificate_url,
        profiles (
          id,
          full_name,
          gender,
          photo_url
        )
      `)

    // ✅ Only show verified in production
    if (process.env.NEXT_PUBLIC_DEV_MODE !== 'true') {
      query = query.eq('verified', true)
    }

    // ✅ Filters
    if (filters.city) {
      query = query.eq('location', filters.city)
    }

    if (filters.maxFee) {
      query = query.lte('minimum_fee', Number(filters.maxFee))
    }

    if (filters.minExperience) {
      query = query.gte('experience', Number(filters.minExperience))
    }

    if (filters.minRating) {
      query = query.gte('rating', Number(filters.minRating))
    }

    // ✅ Execute query
    const { data, error } = await query.order('rating', {
      ascending: false
    })

    if (error) {
      console.error('🔥 useLawyers error:', error)
      setError(error.message)
      setLawyers([])
    } else {
      setLawyers(data || [])
    }

    setLoading(false)
  }, [
    filters.city,
    filters.maxFee,
    filters.minExperience,
    filters.minRating
  ])

  useEffect(() => {
    fetchLawyers()
  }, [fetchLawyers])

  return {
    lawyers,
    loading,
    error,
    refetch: fetchLawyers
  }
}