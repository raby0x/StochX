import { useSearchParams } from 'react-router-dom'
import { PriceChart } from '@/components/market/PriceChart'
import { OrderBook } from '@/components/market/OrderBook'
import { OrderForm } from '@/components/market/OrderForm'
import { AssetList } from '@/components/market/AssetList'
import { useMarketStore } from '@/store/market'

const FALLBACK_SYMBOL = 'AURX'

export function Trading() {
  const [params, setParams] = useSearchParams()
  // fetchStocks is now called once in AppShell — not here
  const stocks = useMarketStore((s) => s.stocks)

  const symbol = params.get('symbol') ?? FALLBACK_SYMBOL
  const list = Object.values(stocks)

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[220px_1fr_240px_260px]">
      {/* Left: asset list with watchlist star — desktop only */}
      <div className="hidden lg:block">
        <AssetList
          stocks={list}
          activeSymbol={symbol}
          onSelect={(s) => setParams({ symbol: s })}
        />
      </div>

      {/* Chart */}
      <div className="min-h-[360px]">
        <PriceChart key={symbol} symbol={symbol} />
      </div>

      <div><OrderBook symbol={symbol} /></div>
      <div><OrderForm symbol={symbol} /></div>

      {/* Mobile: symbol selector */}
      <div className="lg:hidden">
        <label className="flex flex-col gap-1 text-xs text-muted">
          Symbol
          <select value={symbol} onChange={(e) => setParams({ symbol: e.target.value })}
            className="rounded-lg border border-line bg-panel-raised px-3 py-2 text-sm text-ink outline-none focus:border-amber">
            {list.map((s) => <option key={s.symbol} value={s.symbol}>{s.symbol}</option>)}
          </select>
        </label>
      </div>
    </div>
  )
}
