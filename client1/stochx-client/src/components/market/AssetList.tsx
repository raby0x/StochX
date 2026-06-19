import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { Star } from 'lucide-react'
import { useWatchlist } from '@/hooks/useWatchlist'
import { formatPercent, formatPrice } from '@/utils/format'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Stock } from '@/types'

interface AssetListProps {
  stocks: Stock[]
  activeSymbol?: string
  onSelect?: (symbol: string) => void
}

export function AssetList({ stocks, activeSymbol, onSelect }: AssetListProps) {
  const { isWatched, toggle } = useWatchlist()

  const Row = ({ stock }: { stock: Stock }) => {
    const content = (
      <div
        className={clsx(
          'flex items-center justify-between border-b border-line/60 px-4 py-2.5 text-sm transition-colors hover:bg-panel-raised',
          activeSymbol === stock.symbol && 'bg-panel-raised'
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggle(stock.symbol)
            }}
            className="shrink-0 transition-colors hover:text-amber"
            title={isWatched(stock.symbol) ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <Star
              size={14}
              fill={isWatched(stock.symbol) ? 'currentColor' : 'none'}
              className={isWatched(stock.symbol) ? 'text-amber' : 'text-muted'}
            />
          </button>

          <div className="min-w-0">
            <div className="font-medium text-ink">{stock.symbol}</div>
            <div className="text-xs text-muted truncate">{stock.name}</div>
          </div>
        </div>

        <div className="shrink-0 text-right ml-2">
          <div className="font-mono text-ink">
            {formatPrice(stock.currentPrice)}
          </div>

          {stock.dayChange !== undefined && (
            <div
              className={clsx(
                'font-mono text-xs',
                stock.dayChange >= 0 ? 'text-gain' : 'text-loss'
              )}
            >
              {formatPercent(stock.dayChange)}
            </div>
          )}
        </div>
      </div>
    )

    if (onSelect) {
      return (
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelect(stock.symbol)}
          className="cursor-pointer"
        >
          {content}
        </div>
      )
    }

    return (
      <Link
        to={`/stock/${stock.symbol}`}
        className="block"
      >
        {content}
      </Link>
    )
  }

  return (
    <div className="flex h-[900px] flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div className="border-b border-line px-4 py-3 font-display text-sm font-semibold text-ink">
        Markets
      </div>

      <div className="scroll-thin flex-1 overflow-y-auto">
        {stocks.length === 0 ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-2 px-1 py-1">
                <div className="flex flex-col gap-1.5 flex-1">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-2.5 w-20" />
                </div>
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        ) : (
          stocks.map((stock) => (
            <Row key={stock.symbol} stock={stock} />
          ))
        )}
      </div>
    </div>
  )
}