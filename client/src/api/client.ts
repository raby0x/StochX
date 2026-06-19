import axios, {
  type AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { config } from '@/config'
import { useAuthStore } from '@/store/auth'
import type { AuthTokens } from '@/types'

export interface ApiEnvelope<T = unknown> {
  message: string
  status: 'Success' | 'Failed'
  success?: boolean
  data?: T
}

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

export async function unwrap<T>(
  promise: Promise<AxiosResponse<ApiEnvelope<T>>>
): Promise<T> {
  const { data } = await promise
  return data.data as T
}

export async function unwrapMessage(
  promise: Promise<AxiosResponse<ApiEnvelope>>
): Promise<string> {
  const { data } = await promise
  return data.message
}

// Attach access token to every request
apiClient.interceptors.request.use((req: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().tokens?.accessToken
  if (token) req.headers.set('Authorization', `Bearer ${token}`)
  return req
})

let isLoggingOut = false
let refreshPromise: Promise<AuthTokens | null> | null = null

async function tryRefresh(): Promise<AuthTokens | null> {
  try {
    const { data } = await axios.post<ApiEnvelope<{ accessToken: string }>>(
      `${config.apiBaseUrl}/auth/refresh-token`,
      {},
      { withCredentials: true }
    )
    const accessToken = data.data?.accessToken
    if (!accessToken) return null
    const tokens: AuthTokens = { accessToken }
    const user = useAuthStore.getState().user
    if (user) useAuthStore.getState().setSession(user, tokens)
    return tokens
  } catch {
    return null
  }
}

function doLogout() {
  // Guard: only call logout once even if multiple 401s fire simultaneously
  if (isLoggingOut) return
  isLoggingOut = true
  // Defer to next tick so we're not mutating Zustand store mid-render
  setTimeout(() => {
    useAuthStore.getState().logout()
    isLoggingOut = false
  }, 0)
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<ApiEnvelope>) => {
    // Workaround: server sends status:'Success' body with 401 HTTP on sign-in
    if (
      error.response?.status === 401 &&
      error.response.data?.status === 'Success'
    ) {
      return error.response
    }

    const original = error.config as
      | (InternalAxiosRequestConfig & { _retried?: boolean })
      | undefined

    // Skip retry for refresh-token requests themselves to avoid loops
    const isRefreshCall = original?.url?.includes('/auth/refresh-token')

    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !isRefreshCall
    ) {
      original._retried = true
      refreshPromise ??= tryRefresh().finally(() => { refreshPromise = null })
      const tokens = await refreshPromise

      if (tokens) {
        original.headers.set('Authorization', `Bearer ${tokens.accessToken}`)
        return apiClient(original)
      }

      // Refresh failed — token is expired, log out safely
      doLogout()
    }

    return Promise.reject(error)
  }
)
