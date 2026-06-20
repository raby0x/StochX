export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api',
  wsBaseUrl: import.meta.env.VITE_WS_BASE_URL ?? 'ws://localhost:8000/ws',
  nodeEnv: import.meta.env.VITE_NODE_ENV ?? 'production',
} as const
