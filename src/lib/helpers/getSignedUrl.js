import { createClient } from '@/lib/supabase/client'
import { STORAGE_BUCKET } from '@/lib/constants'

/**
 * Returns a signed URL for a private file in Supabase Storage.
 * @param {string} filePath - The path of the file in the bucket
 * @param {number} expiresIn - Seconds until expiry (default: 3600)
 */
export async function getSignedUrl(filePath, expiresIn = 3600) {
  const supabase = createClient()

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(filePath, expiresIn)

  if (error) throw new Error(`Signed URL failed: ${error.message}`)
  return data.signedUrl
}
