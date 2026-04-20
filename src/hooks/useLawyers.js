'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useLawyers(filters = {}, options = {}) {
  const [lawyers, setLawyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const sortBy = options.sortBy || 'rating'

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
    let orderedQuery = query

    if (sortBy === 'merit') {
      orderedQuery = orderedQuery
        .order('rating', { ascending: false })
        .order('total_reviews', { ascending: false })
    } else {
      orderedQuery = orderedQuery.order('rating', { ascending: false })
    }

    const { data, error } = await orderedQuery

    if (error) {
      console.error('🔥 useLawyers error:', error)
      setError(error.message)
      setLawyers([])
    } else {
      const lawyersData = data || []

      if (sortBy === 'merit') {
        const sortedByMerit = [...lawyersData].sort((a, b) => {
          const ratingA = a?.rating || 0
          const ratingB = b?.rating || 0
          const reviewsA = a?.total_reviews || 0
          const reviewsB = b?.total_reviews || 0

          if (ratingB !== ratingA) return ratingB - ratingA
          return reviewsB - reviewsA
        })

        setLawyers(sortedByMerit)
      } else {
        setLawyers(lawyersData)
      }
    }

    setLoading(false)
  }, [
    filters.city,
    filters.maxFee,
    filters.minExperience,
    filters.minRating,
    sortBy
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