'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

/**
 * Client-side auth guard — redirects if user is not authenticated
 * or doesn't have the required role.
 *
 * Usage:
 *   useAuthGuard()              // just requires login
 *   useAuthGuard('user')        // requires role=user
 *   useAuthGuard('lawyer')      // requires role=lawyer
 *   useAuthGuard('admin')       // requires role=admin
 *
 * Middleware handles server-side protection.
 * This hook is a client-side safety net for dynamic navigations.
 */
export function useAuthGuard(requiredRole = null) {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return // wait for auth to resolve

    if (!user) {
      router.replace(`/login?next=${window.location.pathname}`)
      return
    }

    if (requiredRole && profile?.role !== requiredRole && profile?.role !== 'admin') {
      // Wrong role — redirect to their correct dashboard
      if (profile?.role === 'lawyer') router.replace('/dashboard/lawyer')
      else if (profile?.role === 'user') router.replace('/dashboard/user')
      else router.replace('/')
    }
  }, [user, profile, loading, requiredRole])

  return { user, profile, loading }
}
