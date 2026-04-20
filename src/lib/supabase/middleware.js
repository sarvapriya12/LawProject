import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

// Routes that require authentication
const PROTECTED_ROUTES = ['/dashboard']

// Routes only for role=user
const USER_ONLY_ROUTES = ['/dashboard/user']

// Routes only for role=lawyer
const LAWYER_ONLY_ROUTES = ['/dashboard/lawyer']

// Routes only for role=admin
const ADMIN_ONLY_ROUTES = ['/admin']
const ADMIN_LOGIN_ROUTE = '/admin-login'
const LEGACY_ADMIN_LOGIN_ROUTE = '/admin/login'

// Routes that logged-in users should NOT see (auth pages)
const AUTH_ROUTES = ['/login', '/signup']

export async function updateSession(request) {
  const { pathname, searchParams } = request.nextUrl
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Always refresh session first
  const { data: { user } } = await supabase.auth.getUser()

  // ── Helpers ──────────────────────────────────────────────
  const redirect = (path) => {
    const url = request.nextUrl.clone()
    url.pathname = path
    url.search = ''
    return NextResponse.redirect(url)
  }

  const isUnder = (routes) => routes.some(r => pathname.startsWith(r))
  const isAdminLoginRoute = pathname === ADMIN_LOGIN_ROUTE

  if (pathname === LEGACY_ADMIN_LOGIN_ROUTE) {
    return redirect(ADMIN_LOGIN_ROUTE)
  }

  // ── 1. Not logged in → block protected routes ─────────────
  if (!user && isUnder(PROTECTED_ROUTES)) {
    // Save where they were trying to go so we can redirect back after login
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  // ── 2. Not logged in → block admin routes ─────────────────
  if (!user && isUnder(ADMIN_ONLY_ROUTES) && !isAdminLoginRoute) {
    return redirect(ADMIN_LOGIN_ROUTE)
  }

  // ── 3. Logged in → fetch role for role-based routing ──────
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role

    if (isAdminLoginRoute) {
      if (role === 'admin') return redirect('/admin')
      if (role === 'lawyer') return redirect('/dashboard/lawyer')
      if (role === 'user') return redirect('/dashboard/user')
      return redirect('/')
    }

    // ── 4. Logged-in users shouldn't hit auth pages ──────────
    if (isUnder(AUTH_ROUTES)) {
      if (role === 'lawyer') return redirect('/dashboard/lawyer')
      if (role === 'user')   return redirect('/dashboard/user')
      if (role === 'admin')  return redirect('/admin')
      return redirect('/')
    }

    // ── 5. Role mismatch guards ───────────────────────────────

    // Non-users trying to access /dashboard/user
    if (isUnder(USER_ONLY_ROUTES) && role !== 'user' && role !== 'admin') {
      if (role === 'lawyer') return redirect('/dashboard/lawyer')
      return redirect('/')
    }

    // Non-lawyers trying to access /dashboard/lawyer
    if (isUnder(LAWYER_ONLY_ROUTES) && role !== 'lawyer' && role !== 'admin') {
      if (role === 'user') return redirect('/dashboard/user')
      return redirect('/')
    }

    // Non-admins trying to access /admin
    if (isUnder(ADMIN_ONLY_ROUTES) && !isAdminLoginRoute && role !== 'admin') {
      if (role === 'lawyer') return redirect('/dashboard/lawyer')
      if (role === 'user')   return redirect('/dashboard/user')
      return redirect('/')
    }
  }

  return supabaseResponse
}
