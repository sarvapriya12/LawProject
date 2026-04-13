import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { recalculateRating } from '@/lib/helpers/recalculateRating'
import { useAuth } from '@/context/AuthContext'

export function useReviews(lawyerId) {
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function submitReview({ rating, comment }) {
    setSubmitting(true)
    setError(null)
    const supabase = createClient()

    const { error: insertError } = await supabase
      .from('reviews')
      .insert({ user_id: user.id, lawyer_id: lawyerId, rating, comment })

    if (insertError) {
      setError(insertError.message)
      setSubmitting(false)
      return false
    }

    await recalculateRating(lawyerId)
    setSubmitting(false)
    return true
  }

  return { submitReview, submitting, error }
}
