import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { resendVerificationEmail, verifyEmail } from '@/api/auth'
import { useAuthStore } from '@/store/auth'

export function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()
  const setSession = useAuthStore((s) => s.setSession)

  const [email, setEmail] = useState((location.state as { email?: string } | null)?.email ?? '')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setSubmitting(true)
    try {
      const { user, accessToken } = await verifyEmail({ email, otp })
      setSession(user, { accessToken })
      navigate('/')
    } catch {
      setError('That code did not work. Check it and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    setError(null)
    setInfo(null)
    setResending(true)
    try {
      const message = await resendVerificationEmail(email)
      setInfo(message || 'A new code has been sent to your email.')
    } catch {
      setError('Could not resend the code. Try again in a moment.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-base px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl border border-line bg-panel p-8">
        <div className="mb-1 font-display text-2xl font-bold text-ink">
          STOCH<span className="text-amber">X</span>
        </div>
        <p className="mb-6 text-sm text-muted">Enter the verification code sent to your email.</p>

        <label className="mb-3 flex flex-col gap-1 text-xs text-muted">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-line bg-panel-raised px-3 py-2 text-sm text-ink outline-none focus:border-amber" />
        </label>

        <label className="mb-4 flex flex-col gap-1 text-xs text-muted">
          Verification code
          <input type="text" required inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value)}
            className="rounded-lg border border-line bg-panel-raised px-3 py-2 font-mono text-sm tracking-widest text-ink outline-none focus:border-amber" />
        </label>

        {error && <p className="mb-3 text-xs text-loss">{error}</p>}
        {info && <p className="mb-3 text-xs text-gain">{info}</p>}

        <button type="submit" disabled={submitting}
          className="w-full rounded-lg bg-amber py-2.5 text-sm font-semibold text-base transition-opacity hover:opacity-90 disabled:opacity-50">
          {submitting ? 'Verifying…' : 'Verify email'}
        </button>

        <button type="button" onClick={handleResend} disabled={resending || !email}
          className="mt-3 w-full rounded-lg border border-line py-2.5 text-sm text-muted transition-colors hover:text-ink disabled:opacity-50">
          {resending ? 'Sending…' : 'Resend code'}
        </button>
      </form>
    </div>
  )
}
