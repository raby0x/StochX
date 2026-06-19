import type { OrderBookLevel, OrderBookSnapshot } from '@/types'

interface OrderBookProps {
  symbol: string
}

// Placeholder data — replace with WebSocket subscription once server
// exposes a live order book channel.
const PLACEHOLDER: OrderBookSnapshot = {
  symbol: '',
  asks: [
    { price: 18200.0, size: 12 },
    { price: 18190.5, size: 31 },
    { price: 18185.0, size: 45 },
    { price: 18175.25, size: 8 },
  ],
  bids: [
    { price: 18116.8, size: 27 },
    { price: 18100.0, size: 52 },
    { price: 18090.5, size: 15 },
    { price: 18080.0, size: 64 },
  ],
}

function maxSize(book: OrderBookSnapshot) {
  return Math.max(1, ...book.asks.map((l: OrderBookLevel) => l.size), ...book.bids.map((l: OrderBookLevel) => l.size))
}

export function OrderBook({ symbol }: OrderBookProps) {
  const book: OrderBookSnapshot = { ...PLACEHOLDER, symbol }
  const max = maxSize(book)

  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-panel">
      <div className="border-b border-line px-4 py-3 font-display text-sm font-semibold text-ink">
        Order Book
        <span className="ml-2 font-mono text-xs text-amber">(Feature in development)</span>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-1 p-2 font-mono text-xs">
        <div className="space-y-0.5">
          {[...book.asks].reverse().map((level: OrderBookLevel, i: number) => (
            <div key={i} className="relative flex items-center justify-between px-2 py-1">
              <div className="absolute inset-y-0 right-0 bg-loss-dim" style={{ width: `${(level.size / max) * 100}%` }} />
              <span className="relative text-loss">{level.price.toFixed(2)}</span>
              <span className="relative text-muted">{level.size}</span>
            </div>
          ))}
        </div>
        <div className="px-2 py-1 text-center font-display text-sm font-semibold text-amber">
          {((book.asks[0].price + book.bids[0].price) / 2).toFixed(2)}
        </div>
        <div className="space-y-0.5">
          {book.bids.map((level: OrderBookLevel, i: number) => (
            <div key={i} className="relative flex items-center justify-between px-2 py-1">
              <div className="absolute inset-y-0 right-0 bg-gain-dim" style={{ width: `${(level.size / max) * 100}%` }} />
              <span className="relative text-gain">{level.price.toFixed(2)}</span>
              <span className="relative text-muted">{level.size}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
