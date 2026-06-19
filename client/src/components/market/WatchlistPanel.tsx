import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { clsx } from 'clsx'
import { useWatchlist } from '@/hooks/useWatchlist'
import { useMarketStore } from '@/store/market'
import { formatPercent, formatPrice } from '@/utils/format'
import { Skeleton } from '@/components/ui/Skeleton'

export function WatchlistPanel() {
  const { watchlist, toggle, loading } = useWatchlist()
  const stocks = useMarketStore((s) => s.stocks)

  return (
    <div className="flex h-[500px] flex-col  overflow-auto rounded-xl border border-line bg-panel">
      <div className="border-b border-line px-4 py-3 font-display text-xl font-semibold text-ink">
        Watchlist // To Make Dp Watchlist Panel in Dashboard
      </div>

      {loading && (
        <div className="flex flex-col gap-2 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-3 py-1">
              <div className="flex items-center gap-2 flex-1">
                <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
                <div className="flex flex-col gap-1.5 flex-1">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-2.5 w-24" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5 items-end">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-2.5 w-12" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && watchlist.length === 0 && (
        <p className="px-4 py-3 text-sm text-muted">
          No symbols yet — tap ☆ next to any stock to add it.
        </p>
      )}

      {!loading && watchlist.length > 0 && (
        <div className="scroll-thin flex-1 overflow-y-auto">
          {watchlist.map((item) => {
            const live = stocks[item.symbol]
            return (
              <div key={item._id}
                className="flex items-center justify-between border-b border-line/60 px-4 py-2.5 text-sm transition-colors hover:bg-panel-raised">
                <div className="flex items-center gap-2 min-w-0">
                  <button type="button" onClick={() => toggle(item.symbol)}
                    className="shrink-0 text-amber transition-colors hover:text-muted"
                    title="Remove from watchlist">
                    <Star size={14} fill="currentColor" />
                  </button>
                  <Link to={`/stock/${item.symbol}`} className="min-w-0">
                    <div className="font-medium text-ink truncate">{item.symbol}</div>
                    <div className="text-xs text-muted truncate">{item.companyName}</div>
                  </Link>
                </div>

                <Link to={`/stock/${item.symbol}`} className="shrink-0 text-right ml-2">
                  {live ? (
                    <>
                      <div className="font-mono text-ink">{formatPrice(live.currentPrice)}</div>
                      {live.dayChange !== undefined && (
                        <div className={clsx('font-mono text-xs', live.dayChange >= 0 ? 'text-gain' : 'text-loss')}>
                          {formatPercent(live.dayChange)}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-xs text-muted">{item.sector}</div>
                  )}
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
