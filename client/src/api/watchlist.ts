import { apiClient, unwrap } from '@/api/client'
import type { WatchlistDeleteResponse, WatchlistItem } from '@/types'

// GET /api/watchlist
export async function fetchWatchlist() {
  return unwrap<WatchlistItem[]>(apiClient.get('/watchlist'))
}

// POST /api/watchlist
export async function addToWatchlist(symbol: string) {
  return unwrap<WatchlistItem>(apiClient.post('/watchlist', { symbol }))
}

// DELETE /api/watchlist — symbol in request body
export async function removeFromWatchlist(symbol: string) {
  return unwrap<WatchlistDeleteResponse>(
    apiClient.delete('/watchlist', { data: { symbol } })
  )
}
