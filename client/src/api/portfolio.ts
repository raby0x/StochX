import { apiClient, unwrap } from '@/api/client'
import type { Holding, PortfolioSummary } from '@/types'

// GET /api/portfolio/
export async function fetchPortfolio() {
  return unwrap<{ holdings: Holding[] }>(apiClient.get('/portfolio/'))
}

// GET /api/portfolio/summary
export async function fetchPortfolioSummary() {
  return unwrap<PortfolioSummary>(apiClient.get('/portfolio/summary'))
}

// GET /api/portfolio/:symbol
// Note: server returns { data: null } with 200 when no holding exists (not 404)
export async function fetchHolding(symbol: string): Promise<Holding | null> {
  const result = await unwrap<Holding | null>(apiClient.get(`/portfolio/${symbol}`))
  return result ?? null
}
