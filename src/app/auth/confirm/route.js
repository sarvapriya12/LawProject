import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Fetch role to redirect correctly
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile?.role === 'lawyer') redirect('/dashboard/lawyer')
        if (profile?.role === 'user')   redirect('/dashboard/user')
      }
      redirect(next)
    }
  }

  // If something went wrong, send to error page
  redirect('/auth/error')
}
