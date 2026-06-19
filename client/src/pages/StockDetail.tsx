import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { clsx } from 'clsx'
import { Star } from 'lucide-react'
import { fetchStockDetail, fetchPriceHistory } from '@/api/market'
import { PriceChart } from '@/components/market/PriceChart'
import { IndicatorCharts } from '@/components/market/IndicatorCharts'
import { OrderForm } from '@/components/market/OrderForm'
import { formatCurrency, formatPercent, formatPrice } from '@/utils/format'
import { useWatchlist } from '@/hooks/useWatchlist'
import type { PriceHistory, StockDetail as StockDetailType, StockFinancials } from '@/types'
import { SignalBadge } from '@/components/market/SignalBadge'

export function StockDetail() {
  const { symbol = '' } = useParams<{ symbol: string }>()
  
  const [stock, setStock] = useState<StockDetailType | null>(null)
  const [financials, setFinancials] = useState<StockFinancials | null>(null)
  const [history, setHistory] = useState<PriceHistory[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
 
    // Reset ALL state immediately so nothing from the previous symbol leaks
    setStock(null)
    setFinancials(null)
    setHistory([])
    setHistoryLoading(true)
    setError(false)

    let cancelled = false

    fetchStockDetail(symbol)
      .then(({ stock, financials }) => {
        if (cancelled) return
        setStock(stock)
        setFinancials(financials)
      })
      .catch(() => { if (!cancelled) setError(true) })

    fetchPriceHistory(symbol)
      .then(({ history }) => {
        if (cancelled) return
        setHistory(history)
        
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setHistoryLoading(false) })

        

    return () => { cancelled = true }
  }, [symbol])

  const { isWatched, toggle } = useWatchlist()

  const dayChange = stock?.openPrice
    ? ((stock.currentPrice - stock.openPrice) / stock.openPrice) * 100
    : null

  const priceStats = stock ? [
    { label: 'Open', value: formatPrice(stock.openPrice) },
    { label: 'High', value: formatPrice(stock.highPrice) },
    { label: 'Low', value: formatPrice(stock.lowPrice) },
    { label: 'Listing price', value: formatPrice(stock.listingPrice) },
    { label: 'Volume', value: stock.volume.toLocaleString() },
    { label: 'Sector', value: stock.sector },
  ] : []

  const finStats = financials ? [
    { label: 'Market cap', value: formatCurrency(financials.marketCap) },
    { label: 'P/E ratio', value: financials.peRatio.toFixed(2) },
    { label: 'P/B ratio', value: financials.pbRatio.toFixed(2) },
    { label: 'EPS', value: financials.eps.toFixed(2) },
    { label: 'Revenue', value: formatCurrency(financials.revenue) },
    { label: 'Net profit', value: formatCurrency(financials.netProfit) },
    { label: 'Profit margin', value: formatPercent(financials.profitMargin) },
    { label: 'Div. yield', value: formatPercent(financials.dividendYield) },
    { label: 'Div./share', value: financials.dividendPerShare.toFixed(2) },
    { label: 'Book value', value: financials.bookValue.toFixed(2) },
    { label: 'Debt/equity', value: financials.debtToEquity.toFixed(2) },
    { label: 'Total assets', value: formatCurrency(financials.totalAssets) },
    { label: 'Liabilities', value: formatCurrency(financials.totalLiabilities) },
    { label: 'Total shares', value: financials.totalShares.toLocaleString() },
    { label: 'Public float', value: financials.publicFloat.toLocaleString() },
    { label: 'Fiscal year', value: financials.fiscalYearEnd },
  ] : []

   history.forEach(c => {
    console.log({
        ...c,
        dateISO: new Date(c.date).toISOString()
    });
  });
  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-start gap-3">
          <button type="button" onClick={() => toggle(symbol)}
            className="mt-1 shrink-0 transition-colors hover:text-amber"
            title={isWatched(symbol) ? 'Remove from watchlist' : 'Add to watchlist'}>
            <Star size={20}
              fill={isWatched(symbol) ? 'currentColor' : 'none'}
              className={isWatched(symbol) ? 'text-amber' : 'text-muted'} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">
              {symbol}
              {stock && <span className="ml-2 text-base font-normal text-muted">{stock.name}</span>}
            </h1>
            {stock && <span className="text-xs text-muted">{stock.sector}</span>}
            {!stock && !error && <span className="text-xs text-muted animate-pulse">Loading…</span>}
            {error && <p className="mt-1 text-xs text-amber">Couldn't reach /stock/each/{symbol}</p>}
          </div>
        </div>

        {stock && (
          <div className="text-right">
            <div className="font-mono text-2xl text-ink">{formatPrice(stock.currentPrice)}</div>
            {dayChange !== null && (
              <div className={clsx('font-mono text-sm', dayChange >= 0 ? 'text-gain' : 'text-loss')}>
                {formatPercent(dayChange)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Price stats bar */}
      {priceStats.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {priceStats.map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-panel p-3">
              <div className="text-xs text-muted">{s.label}</div>
              <div className="mt-1 font-mono text-sm text-ink">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Chart + order form */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-4">
          <div style={{ minHeight: 320 }}>
            {/* Key forces a full remount when symbol changes */}
            <PriceChart key={symbol} symbol={symbol} candles={history} />
          </div>
          <IndicatorCharts candles={history} loading={historyLoading} />
        </div>
        <div>
          <OrderForm key={symbol} symbol={symbol} />
        </div>
      </div>
      {stock && (stock.rsi !== undefined || stock.macdSignal || stock.compositeSignal) && (
  <div className="grid grid-cols-3 gap-3">
    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-1 text-xs text-muted">RSI (14)</div>
      <div className="font-mono text-2xl font-semibold text-ink">
        {stock.rsi?.toFixed(2) ?? '—'}
      </div>
      <div className={clsx('mt-1 text-xs font-medium',
        stock.rsi === undefined ? 'text-faint' :
        stock.rsi < 30 ? 'text-gain' :
        stock.rsi > 70 ? 'text-loss' : 'text-muted'
      )}>
        {stock.rsi === undefined ? '—' :
         stock.rsi < 30 ? 'OVERSOLD' :
         stock.rsi > 70 ? 'OVERBOUGHT' : 'NEUTRAL'}
      </div>
      {stock.rsi !== undefined && (
        <div className="mt-2 h-1.5 w-full rounded-full bg-panel-raised overflow-hidden">
          <div
            className={clsx('h-full rounded-full transition-all',
              stock.rsi < 30 ? 'bg-gain' :
              stock.rsi > 70 ? 'bg-loss' : 'bg-amber'
            )}
            style={{ width: `${stock.rsi}%` }}
          />
        </div>
      )}
    </div>

    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-1 text-xs text-muted">MACD Signal</div>
      <div className="mt-2">
        <SignalBadge signal={stock.macdSignal} size="md" />
      </div>
      <div className="mt-2 text-xs text-faint">Based on EMA (12, 26, 9)</div>
    </div>

    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-1 text-xs text-muted">Composite Signal</div>
      <div className="mt-2">
        <SignalBadge signal={stock.compositeSignal} size="md" />
      </div>
      <div className="mt-2 text-xs text-faint">RSI + MACD combined</div>
    </div>
  </div>
)}

      {/* Financials */}
      {finStats.length > 0 && (
        <div>
          <h2 className="mb-3 font-display text-base font-semibold text-ink">Financials</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {finStats.map((s) => (
              <div key={s.label} className="rounded-xl border border-line bg-panel p-3">
                <div className="text-xs text-muted">{s.label}</div>
                <div className="mt-1 font-mono text-sm text-ink">{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
