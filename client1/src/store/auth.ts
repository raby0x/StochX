import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthTokens, User } from '@/types'

interface AuthState {
  user: User | null
  tokens: AuthTokens | null
  setSession: (user: User, tokens: AuthTokens) => void
  updateUser: (user: User) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      setSession: (user, tokens) => set({ user, tokens }),
      updateUser: (user) => set({ user }),
      logout: () => set({ user: null, tokens: null }),
    }),
    { name: 'stochx-auth', version: 2 }
  )
)
