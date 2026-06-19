import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

/**
 * Blocks access to guest-only pages (login, signup, verify-email)
 * when the user is already authenticated. Redirects to the dashboard.
 */
export function GuestRoute() {
  const tokens = useAuthStore((s) => s.tokens)
  if (tokens) return <Navigate to="/" replace />
  return <Outlet />
}
