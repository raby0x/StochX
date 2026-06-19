import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signIn } from '@/api/auth'
import { useAuthStore } from '@/store/auth'

export function Login() {
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const { user, accessToken } = await signIn(email, password)
      setSession(user, { accessToken })
      navigate('/')
    } catch {
      setError('Could not sign in. Check your credentials and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-base px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl border border-line bg-panel p-8">
        <div className="mb-1 font-display text-2xl font-bold text-ink">
          STOCH<span className="text-amber">X</span>
        </div>
        <p className="mb-6 text-sm text-muted">Sign in to your trading account.</p>

        <label className="mb-3 flex flex-col gap-1 text-xs text-muted">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-line bg-panel-raised px-3 py-2 text-sm text-ink outline-none focus:border-amber" />
        </label>

        <label className="mb-4 flex flex-col gap-1 text-xs text-muted">
          Password
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-line bg-panel-raised px-3 py-2 text-sm text-ink outline-none focus:border-amber" />
        </label>

        {error && <p className="mb-4 text-xs text-loss">{error}</p>}

        <button type="submit" disabled={submitting}
          className="w-full rounded-lg bg-amber py-2.5 text-sm font-semibold text-base transition-opacity hover:opacity-90 disabled:opacity-50">
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="mt-4 text-center text-xs text-muted">
          No account?{' '}
          <Link to="/signup" className="text-amber hover:underline">Sign up</Link>
        </p>
      </form>
    </div>
  )
}
