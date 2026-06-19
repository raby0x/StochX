import { create } from 'zustand'
import type { Stock, WatchlistItem } from '@/types'

interface MarketState {
  stocks: Record<string, Stock>
  watchlist: WatchlistItem[]
  watchlistLoading: boolean
  setStocks: (stocks: Stock[]) => void
  upsertStock: (stock: Stock) => void
  setWatchlist: (items: WatchlistItem[]) => void
  setWatchlistLoading: (loading: boolean) => void
  addWatchlistItem: (item: WatchlistItem) => void
  removeWatchlistItem: (symbol: string) => void
}

export const useMarketStore = create<MarketState>((set) => ({
  stocks: {},
  watchlist: [],
  watchlistLoading: true,
  setStocks: (stocks) =>
    set(() => ({
      stocks: Object.fromEntries(stocks.map((s) => [s.symbol, s])),
    })),
  upsertStock: (stock) =>
    set((state) => ({
      stocks: { ...state.stocks, [stock.symbol]: stock },
    })),
  setWatchlist: (items) => set({ watchlist: items }),
  setWatchlistLoading: (loading) => set({ watchlistLoading: loading }),
  addWatchlistItem: (item) =>
    set((state) => ({
      watchlist: [...state.watchlist.filter((i) => i.symbol !== item.symbol), item],
    })),
  removeWatchlistItem: (symbol) =>
    set((state) => ({
      watchlist: state.watchlist.filter((i) => i.symbol !== symbol),
    })),
}))
