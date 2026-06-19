import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { fetchPortfolioSummary } from '@/api/portfolio'
import { fetchTradeHistory } from '@/api/trade'
import { formatCurrency, formatPercent } from '@/utils/format'
import { Skeleton } from '@/components/ui/Skeleton'
import type { PortfolioSummary, Trade } from '@/types'

export function SummaryPanel() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null)
  const [trades, setTrades] = useState<Trade[]>([])
  // Single shared loading flag — prevents staggered layout shifts
  const [loading, setLoading] = useState(true)
  const [summaryError, setSummaryError] = useState(false)
  const [tradesError, setTradesError] = useState('')

  const loadDashboard = async () => {
  setLoading(true)

  const [summaryRes, tradesRes] = await Promise.allSettled([
    fetchPortfolioSummary(),
    fetchTradeHistory(1, 5),
  ])

  console.log('Summary fetch result:', summaryRes)
  console.log('Trades fetch result:', tradesRes)
  if (summaryRes.status === "fulfilled") {
    setSummary(summaryRes.value)
  } else {
    setSummaryError(true)
  }

  if (tradesRes.status === "fulfilled") {
    setTrades(tradesRes.value.trades)
  } else {
    setTradesError(tradesRes.reason?.response?.data?.message)
  }

  setLoading(false)
}

useEffect(() => {
  loadDashboard()
}, [])

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Portfolio summary */}
      <div className="rounded-xl border border-line bg-panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-display text-xl font-semibold text-ink">Portfolio Summary</span>
          <Link to="/portfolio" className="text-xs text-amber hover:underline">View all</Link>
        </div>

        {loading && (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-2.5 w-20" />
                <Skeleton className="h-5 w-28" />
              </div>
            ))}
          </div>
        )}
        {!loading && summaryError && <p className="text-sm text-amber">Couldn't reach /portfolio/summary.</p>}
        {!loading && !summaryError && summary && (
          <div className="grid grid-cols-2 gap-3">
            <SummaryStat label="Net worth" value={formatCurrency(summary.netWorth)} />
            <SummaryStat label="Cash balance" value={formatCurrency(summary.cashBalance)} />
            <SummaryStat label="Invested" value={formatCurrency(summary.totalInvested)} />
            <SummaryStat
              label="Total P&L"
              value={`${summary.totalPnL >= 0 ? '+' : ''}${formatCurrency(summary.totalPnL)}`}
              sub={formatPercent(summary.totalPnLPercent)}
              negative={summary.totalPnL < 0}
            />
          </div>
        )}
      </div>

      {/* Recent trades */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="font-display text-xl font-semibold text-ink">Recent Trades</span>
          <Link to="/history" className="text-xs text-amber hover:underline">View all</Link>
        </div>

        {loading && (
          <div className="flex flex-col gap-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex gap-2">
                  <Skeleton className="h-3 w-8" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        )}
        {!loading && tradesError && <p className="px-4 py-3 text-sm text-amber">{tradesError}</p>}
        {!loading && !tradesError && trades.length === 0 && <p className="px-4 py-3 text-sm text-muted">No trades yet.</p>}
        {!loading && !tradesError && trades.length > 0 && (
          <div className="scroll-thin flex-1 overflow-y-auto">
            {trades.map((trade) => (
              <div key={trade._id} className="flex items-center justify-between border-b border-line/60 px-4 py-2 text-sm">
                <div>
                  <span className={clsx('font-mono text-xs', trade.type === 'BUY' ? 'text-gain' : 'text-loss')}>
                    {trade.type}
                  </span>{' '}
                  <span className="font-medium text-ink">{trade.symbol}</span>
                </div>
                <div className="font-mono text-xs text-muted">
                  {trade.qty} @ {trade.priceAtTrade.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryStat({ label, value, sub, negative }: { label: string; value: string; sub?: string; negative?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className={clsx('font-mono text-base', negative ? 'text-loss' : 'text-ink')}>{value}</div>
      {sub && <div className={clsx('font-mono text-xs', negative ? 'text-loss' : 'text-gain')}>{sub}</div>}
    </div>
  )
}
