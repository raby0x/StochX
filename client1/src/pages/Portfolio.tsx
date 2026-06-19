import { useEffect, useState } from 'react'
import { clsx } from 'clsx'
import { Link } from 'react-router-dom'
import { TrendingUp } from 'lucide-react'
import { fetchPortfolio, fetchPortfolioSummary } from '@/api/portfolio'
import { formatCurrency, formatPercent } from '@/utils/format'
import { Skeleton, TableRowSkeleton } from '@/components/ui/Skeleton'
import type { Holding, PortfolioSummary } from '@/types'

export function Portfolio() {
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [summary, setSummary] = useState<PortfolioSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    Promise.all([fetchPortfolio(), fetchPortfolioSummary()])
      .then(([{ holdings }, sum]) => { setHoldings(holdings); setSummary(sum) })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">Portfolio</h1>
          <p className="text-sm text-muted">Your holdings and overall performance.</p>
        </div>
        {/* Quick trade button */}
        <Link
          to="/trading"
          className="flex items-center gap-2 rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-base transition-opacity hover:opacity-90"
        >
          <TrendingUp size={16} />
          Buy / Sell
        </Link>
      </div>

      {error && <p className="text-sm text-amber">Couldn't reach /portfolio on the server.</p>}

      {/* Summary cards skeleton */}
      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-line bg-panel p-4 flex flex-col gap-2">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="h-6 w-28" />
            </div>
          ))}
        </div>
      )}

      {!loading && summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          <SummaryCard label="Net worth" value={formatCurrency(summary.netWorth)} />
          <SummaryCard label="Invested" value={formatCurrency(summary.totalInvested)} />
          <SummaryCard label="Current value" value={formatCurrency(summary.currentValue)} />
          <SummaryCard label="Cash balance" value={formatCurrency(summary.cashBalance)} />
          <SummaryCard
            label="Total P&L"
            value={`${summary.totalPnL >= 0 ? '+' : ''}${formatCurrency(summary.totalPnL)}`}
            sub={formatPercent(summary.totalPnLPercent)}
            signed
            negative={summary.totalPnL < 0}
          />
        </div>
      )}

      {/* Holdings table */}
      <div className="overflow-hidden rounded-xl border border-line bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              <th className="px-4 py-3">Symbol</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Avg buy price</th>
              <th className="px-4 py-3">Live price</th>
              <th className="px-4 py-3">Current value</th>
              <th className="px-4 py-3">Unrealized P&L</th>
              <th className="px-4 py-3">Realized P&L</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {loading && Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={8} />)}

            {!loading && !error && holdings.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-sm text-muted font-sans">
                  No holdings yet.{' '}
                  <Link to="/trading" className="text-amber hover:underline">Start trading →</Link>
                </td>
              </tr>
            )}

            {holdings.map((h) => (
              <tr key={h._id} className="border-b border-line/60 hover:bg-panel-raised transition-colors">
                <td className="px-4 py-3">
                  <div className="font-sans font-medium text-ink">{h.symbol}</div>
                  <div className="font-sans text-xs text-muted">{h.companyName}</div>
                </td>
                <td className="px-4 py-3 text-ink">{h.qty}</td>
                <td className="px-4 py-3 text-ink">{h.avgBuyPrice.toFixed(2)}</td>
                <td className="px-4 py-3 text-ink">{h.livePrice.toFixed(2)}</td>
                <td className="px-4 py-3 text-ink">{formatCurrency(h.currentValue)}</td>
                <td className={clsx('px-4 py-3', h.unrealizedPnL >= 0 ? 'text-gain' : 'text-loss')}>
                  {h.unrealizedPnL >= 0 ? '+' : ''}{formatCurrency(h.unrealizedPnL)}
                  {h.unrealizedPnLPercent !== undefined && (
                    <span className="ml-1 text-xs">({h.unrealizedPnLPercent.toFixed(2)}%)</span>
                  )}
                </td>
                <td className={clsx('px-4 py-3', h.realizedPnL >= 0 ? 'text-gain' : 'text-loss')}>
                  {h.realizedPnL >= 0 ? '+' : ''}{formatCurrency(h.realizedPnL)}
                </td>
                {/* Quick trade button per holding */}
                <td className="px-4 py-3">
                  <Link
                    to={`/trading?symbol=${h.symbol}`}
                    className="inline-flex items-center gap-1 rounded-md border border-amber/40 px-2.5 py-1 text-xs font-medium text-amber transition-colors hover:bg-amber/10"
                  >
                    <TrendingUp size={12} />
                    Trade
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SummaryCard({ label, value, sub, signed, negative }: {
  label: string; value: string; sub?: string; signed?: boolean; negative?: boolean
}) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="text-xs text-muted">{label}</div>
      <div className={clsx('mt-1 font-mono text-lg font-semibold', negative ? 'text-loss' : 'text-ink')}>{value}</div>
      {sub && signed && <div className={clsx('font-mono text-xs', negative ? 'text-loss' : 'text-gain')}>{sub}</div>}
    </div>
  )
}
