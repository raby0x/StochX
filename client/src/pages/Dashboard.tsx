import { useEffect, useState } from 'react'
import { clsx } from 'clsx'
import { Link } from 'react-router-dom'
import { WatchlistPanel } from '@/components/market/WatchlistPanel'
import { SummaryPanel } from '@/components/market/SummaryPanel'
import { fetchMarketOverview } from '@/api/market'
import { formatPercent, formatPrice } from '@/utils/format'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Stock } from '@/types'

export function Dashboard() {
  // fetchStocks is now called once in AppShell — no duplicate call here
  const [gainers, setGainers] = useState<Stock[]>([])
  const [losers, setLosers] = useState<Stock[]>([])
  const [mostActive, setMostActive] = useState<Stock[]>([])
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [overviewError, setOverviewError] = useState(false)

  useEffect(() => {
    fetchMarketOverview()
      .then(({ topGainers, topLosers, mostActive }) => {
        setGainers(topGainers.slice(0, 5))
        setLosers(topLosers.slice(0, 5))
        setMostActive(mostActive.slice(0, 5))
      })
      .catch(() => setOverviewError(true))
      .finally(() => setOverviewLoading(false))
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Overview</h1>
        <p className="text-sm text-muted">Your watchlist, portfolio, and the day's biggest movers.</p>
        {overviewError && <p className="mt-1 text-xs text-amber">Couldn't reach /stock/overview.</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WatchlistPanel />
        <SummaryPanel />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MoversCard title="Top gainers" items={gainers} field="dayChange" positive loading={overviewLoading} />
        <MoversCard title="Top losers" items={losers} field="dayChange" positive={false} loading={overviewLoading} />
        <MoversCard title="Most active" items={mostActive} field="volume" loading={overviewLoading} />
      </div>
    </div>
  )
}

function MoversCard({
  title, items, field, positive, loading, textStyle
}: {
  title: string
  items: Stock[]
  field: 'dayChange' | 'volume'
  positive?: boolean
  loading?: boolean
  textStyle?: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel">
      <div
  className={clsx(
    'border-b border-line px-4 py-3 font-display text-xl font-semibold',
    positive === true && 'text-gain',
    positive === false && field === 'dayChange' && 'text-loss',
    positive === undefined && 'text-ink'
  )}
>
  {title}
</div>
      {loading && (
        <div className="flex flex-col gap-2 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-2.5 w-24" />
              </div>
              <div className="flex flex-col gap-1.5 items-end">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-2.5 w-12" />
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && items.length === 0 && <p className="px-4 py-3 text-sm text-muted">No data.</p>}
      <div>
        {items.map((stock) => (
          <Link key={stock.symbol} to={`/stock/${stock.symbol}`}
            className="flex items-center justify-between border-b border-line/60 px-4 py-2.5 text-sm transition-colors last:border-b-0 hover:bg-panel-raised">
            <div>
              <div className="font-medium text-ink">{stock.symbol}</div>
              <div className="text-xs text-muted">{stock.name}</div>
            </div>
            <div className="text-right">
              <div className={clsx('font-mono text-ink', textStyle)}>{formatPrice(stock.currentPrice)}</div>
              {field === 'dayChange' && stock.dayChange !== undefined && (
                <div className={clsx('font-mono text-xs', positive ? 'text-gain' : 'text-loss')}>
                  {formatPercent(stock.dayChange)}
                </div>
              )}
              {field === 'volume' && (
                <div className="font-mono text-xs text-muted">{stock.volume.toLocaleString()}</div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
