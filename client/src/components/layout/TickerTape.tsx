import { useEffect, useMemo, useRef, useState } from 'react'
import { useMarketStore } from '@/store/market'
import { clsx } from 'clsx'
import type { Stock } from '@/types'

const PLACEHOLDER: Stock[] = [
  { _id: '1', symbol: 'AURX', name: 'Aurion Technologies', sector: 'TECH', currentPrice: 18116.8, highPrice: 18116.8, lowPrice: 16041.25, volume: 187749, dayChange: 2.1 },
  { _id: '2', symbol: 'SOLR', name: 'Solara Power', sector: 'ENERGY', currentPrice: 2.09, highPrice: 2.5, lowPrice: 1.9, volume: 50000, dayChange: -0.8 },
  { _id: '3', symbol: 'HTLX', name: 'Hotelux Group', sector: 'HOSPITALITY', currentPrice: 32.85, highPrice: 34.0, lowPrice: 31.2, volume: 12000, dayChange: 0.4 },
  { _id: '4', symbol: 'MRTX', name: 'Martex Corp', sector: 'FINANCE', currentPrice: 445.5, highPrice: 460.0, lowPrice: 430.0, volume: 9800, dayChange: -1.3 },
]

/** Flashes green or red briefly when a price changes. */
function TickerItem({ stock }: { stock: Stock }) {
  const prevPrice = useRef(stock.currentPrice)
  const [flash, setFlash] = useState<'up' | 'down' | null>(null)

  useEffect(() => {
    if (stock.currentPrice === prevPrice.current) return
    setFlash(stock.currentPrice > prevPrice.current ? 'up' : 'down')
    prevPrice.current = stock.currentPrice
    const t = setTimeout(() => setFlash(null), 800)
    return () => clearTimeout(t)
  }, [stock.currentPrice])

  return (
    <div className="flex items-center gap-2 px-3 font-mono text-sm whitespace-nowrap select-none">
      <span className="font-medium text-ink">{stock.symbol}</span>
      <span
        className={clsx(
          'transition-colors duration-300',
          flash === 'up' && 'text-gain',
          flash === 'down' && 'text-loss',
          flash === null && 'text-muted'
        )}
      >
        {stock.currentPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </span>
      {stock.dayChange !== undefined && (
        <span className={clsx('text-xs', stock.dayChange >= 0 ? 'text-gain' : 'text-loss')}>
          {stock.dayChange >= 0 ? '▲' : '▼'} {Math.abs(stock.dayChange).toFixed(2)}%
        </span>
      )}
    </div>
  )
}

export function TickerTape() {
  const stocks = useMarketStore((s) => s.stocks)
  const items = Object.values(stocks).length > 0 ? Object.values(stocks) : PLACEHOLDER
  // Memoized so ticker doesn't recreate the full doubled array on every store update
  const looped = useMemo(() => [...items, ...items], [items])

  return (
    <div className="overflow-hidden border-b border-line bg-panel">
      <div className="ticker-track flex w-max py-2">
        {looped.map((stock, i) => (
          <TickerItem key={`${stock.symbol}-${i}`} stock={stock} />
        ))}
      </div>
    </div>
  )
}
