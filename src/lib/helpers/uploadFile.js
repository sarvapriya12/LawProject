import { createClient } from '@/lib/supabase/client'
import { STORAGE_BUCKET } from '@/lib/constants'

/**
 * Uploads a file to Supabase Storage under userId/folder/filename
 * so RLS policies can match on the user's UUID in the path.
 */
export async function uploadFile(file, folder = 'misc') {
  const supabase = createClient()

  // Get current user ID — required for RLS path matching
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const ext = file.name.split('.').pop()
  const fileName = `${folder}/${user.id}/${Date.now()}.${ext}`

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file, { upsert: true })

  if (error) throw new Error(`Upload failed: ${error.message}`)
  return data.path
}
