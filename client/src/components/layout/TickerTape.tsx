import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useMarketStore } from '@/store/market'
import { clsx } from 'clsx'
import type { Stock } from '@/types'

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
          'transition-colors duration-300 anim',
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

const MemoTickerItem = React.memo(TickerItem)

export function TickerTape() {
  const stocks = useMarketStore((s) => s.stocks)

  const items = useMemo(() => Object.values(stocks), [stocks])
  const looped = useMemo(() => [...items, ...items], [items])

  return (
    <div className="overflow-hidden max-w-full border-b border-line bg-panel ticker-track">
      <div className=" flex w-max py-2" style={{
    animation: "ticker-scroll 120s linear infinite",
  }}>
        {looped.map((stock, i) => (
          <MemoTickerItem key={`${stock.symbol}-${i}`} stock={stock} />
        ))}
      </div>
    </div>
  )
}