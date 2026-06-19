import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import { AppPreloader } from '@/components/ui/Skeleton'

export function ProtectedRoute() {
  const tokens = useAuthStore((s) => s.tokens)
  // zustand/persist rehydrates asynchronously — wait one tick before
  // deciding to redirect, so we don't flash the login screen on refresh.
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // By the time the first effect runs, zustand has rehydrated from localStorage.
    setReady(true)
  }, [])

  if (!ready) return <AppPreloader />
  if (!tokens) return <Navigate to="/login" replace />
  return <Outlet />
}
