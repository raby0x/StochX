import { apiClient, unwrap } from '@/api/client'
import type { MarketOverview, PriceHistory, Stock, StockDetail, StockFinancials } from '@/types'

// GET /api/stock/all — public, no auth needed
export async function fetchStocks() {
  return unwrap<Stock[]>(apiClient.get('/stock/all'))
}

// GET /api/stock/overview — public
export async function fetchMarketOverview() {
  return unwrap<MarketOverview>(apiClient.get('/stock/overview'))
}

// GET /api/stock/each/:symbol — stock detail + financials
export async function fetchStockDetail(symbol: string) {
  return unwrap<{ stock: StockDetail; financials: StockFinancials }>(
    apiClient.get(`/stock/each/${symbol}`)
  )
}

// GET /api/stock/:symbol/history — price history for charts
export async function fetchPriceHistory(symbol: string) {
  return unwrap<{ symbol: string; count: number; history: PriceHistory[] }>(
    apiClient.get(`/stock/${symbol}/history`)
  )
}
