import { createClient } from '@/lib/supabase/client'

/**
 * Recalculates and updates average rating + total_reviews for a lawyer
 * after a new review is submitted.
 * @param {string} lawyerId
 */
export async function recalculateRating(lawyerId) {
  const supabase = createClient()

  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('rating')
    .eq('lawyer_id', lawyerId)

  if (error) throw new Error(`Fetch reviews failed: ${error.message}`)

  const total = reviews.length
  const avg = total > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
    : 0

  const { error: updateError } = await supabase
    .from('lawyer_details')
    .update({ rating: parseFloat(avg.toFixed(2)), total_reviews: total })
    .eq('id', lawyerId)

  if (updateError) throw new Error(`Rating update failed: ${updateError.message}`)
}
