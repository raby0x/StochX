import { apiClient, unwrap } from '@/api/client'
import type { BuyResponse, SellResponse, Trade, TradeRequest, Pagination } from '@/types'

// POST /api/trade/buy
export async function buyStock(order: TradeRequest) {
  return unwrap<BuyResponse>(apiClient.post('/trade/buy', order))
}

// POST /api/trade/sell
export async function sellStock(order: TradeRequest) {
  return unwrap<SellResponse>(apiClient.post('/trade/sell', order))
}

// GET /api/trade/history?page=&limit=
export async function fetchTradeHistory(page = 1, limit = 20) {
  return unwrap<{ trades: Trade[]; pagination: Pagination; message?: string }>(
    apiClient.get('/trade/history', { params: { page, limit } })
  )
}

// GET /api/trade/history/:symbol
export async function fetchTradeHistoryBySymbol(symbol: string) {
  return unwrap<{ trades: Trade[]; message?: string }>(
    apiClient.get(`/trade/history/${symbol}`)
  )
}
