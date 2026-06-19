import { useEffect } from 'react'
import { addToWatchlist, fetchWatchlist, removeFromWatchlist } from '@/api/watchlist'
import { useMarketStore } from '@/store/market'

/**
 * Global watchlist hook — call once at app level (AppShell) to seed the
 * store, then use anywhere to read/toggle without prop drilling.
 */
export function useWatchlist() {
  const watchlist = useMarketStore((s) => s.watchlist)
  const watchlistLoading = useMarketStore((s) => s.watchlistLoading)
  const setWatchlist = useMarketStore((s) => s.setWatchlist)
  const addWatchlistItem = useMarketStore((s) => s.addWatchlistItem)
  const removeWatchlistItem = useMarketStore((s) => s.removeWatchlistItem)

  const isWatched = (symbol: string) => watchlist.some((i) => i.symbol === symbol)

  async function toggle(symbol: string) {
    if (isWatched(symbol)) {
      removeWatchlistItem(symbol)
      try {
        await removeFromWatchlist(symbol)
      } catch {
        fetchWatchlist().then(setWatchlist).catch(() => {})
      }
    } else {
      try {
        const item = await addToWatchlist(symbol)
        addWatchlistItem(item)
      } catch {
        // silently ignore — stock may already be on watchlist
      }
    }
  }

  return { watchlist, loading: watchlistLoading, isWatched, toggle }
}

/** Seed the watchlist store. Call once inside AppShell. */
export function useWatchlistSeed() {
  const setWatchlist = useMarketStore((s) => s.setWatchlist)
  const setWatchlistLoading = useMarketStore((s) => s.setWatchlistLoading)
  useEffect(() => {
    setWatchlistLoading(true)
    fetchWatchlist()
      .then(setWatchlist)
      .catch(() => {})
      .finally(() => setWatchlistLoading(false))
  }, [setWatchlist, setWatchlistLoading])
}
