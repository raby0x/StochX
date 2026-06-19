import { apiClient, unwrap, unwrapMessage } from '@/api/client'
import type { AuthTokens, SignUpRequest, User, VerifyEmailRequest } from '@/types'

export async function signIn(email: string, password: string) {
  return unwrap<{ user: User; accessToken: string }>(
    apiClient.post('/auth/sign-in', { email, password })
  )
}

export async function signUp(payload: SignUpRequest) {
  return unwrap<{ user: User }>(
    apiClient.post('/auth/sign-up', payload)
  )
}

export async function verifyEmail(payload: VerifyEmailRequest) {
  return unwrap<{ user: User; accessToken: string }>(
    apiClient.post('/auth/verify-email', payload)
  )
}

// Note: server route is /resend-verification-otp (not /resend-verification-email)
export async function resendVerificationEmail(email: string) {
  return unwrapMessage(
    apiClient.post('/auth/resend-verification-otp', { email })
  )
}

// Refresh token is cookie-based — no body sent, withCredentials handles it
export async function refreshToken() {
  return unwrap<AuthTokens>(
    apiClient.post('/auth/refresh-token', {})
  )
}

export async function logout() {
  return unwrapMessage(apiClient.post('/auth/logout'))
}

export async function fetchCurrentUser() {
  return unwrap<User>(apiClient.get('/auth/me'))
}
