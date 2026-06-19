import { useEffect, useMemo, useRef, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { fetchPriceHistory } from '@/api/market'
import { Skeleton } from '@/components/ui/Skeleton'
import type { PriceHistory } from '@/types'

interface PriceChartProps {
  symbol: string
  candles?: PriceHistory[]
}

export function PriceChart({ symbol, candles: externalCandles }: PriceChartProps) {
  const loadedSymbolRef = useRef<string>('')
  const [candles, setCandles] = useState<PriceHistory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Symbol changed — clear stale data immediately
    loadedSymbolRef.current = ''
    setCandles([])
    setLoading(true)

    // If parent already has candles for this symbol, use them — skip the fetch
    if (externalCandles && externalCandles.length > 0) {
      setCandles(externalCandles)
      setLoading(false)
      loadedSymbolRef.current = symbol
      return
    }

    let cancelled = false
    fetchPriceHistory(symbol)
      .then(({ history }) => {
        if (!cancelled && history.length > 0) {
          setCandles(history)
          loadedSymbolRef.current = symbol
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
    // externalCandles intentionally excluded — parent owns the ref
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol])

  // When parent pushes fresh external candles for the current symbol, apply them
  useEffect(() => {
    if (
      externalCandles &&
      externalCandles.length > 0 &&
      externalCandles[0].symbol === symbol
    ) {
      setCandles(externalCandles)
      setLoading(false)
      loadedSymbolRef.current = symbol
    }
  }, [externalCandles, symbol])

  const data = useMemo(() =>
    candles.map((c) => ({
      time: new Date(c.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      close: c.close,
    })),
  [candles])

  return (
    <div className="flex h-full min-h-[320px] flex-col rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="font-display text-sm font-semibold text-ink">{symbol}</span>
        {loading && <span className="text-xs text-muted">Loading chart…</span>}
      </div>

      {/* Skeleton preloader while chart data is fetching */}
      {loading ? (
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-end gap-1 flex-1">
            {Array.from({ length: 24 }).map((_, i) => (
              <Skeleton
                key={i}
                className="flex-1 rounded"
                style={{ height: `${30 + Math.sin(i * 0.6) * 20 + Math.random() * 20}%` }}
              />
            ))}
          </div>
          <Skeleton className="h-3 w-full" />
        </div>
      ) : (
        <div className="flex-1 p-2">
          <ResponsiveContainer width="100%" height="100%" minHeight={200}>
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`priceFill-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F0B429" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#F0B429" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time"
                tick={{ fill: '#868C97', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#262B33' }} tickLine={false} minTickGap={40} />
              <YAxis domain={['auto', 'auto']}
                tick={{ fill: '#868C97', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={false} tickLine={false} width={70}
                tickFormatter={(v) => v.toLocaleString(undefined, { maximumFractionDigits: 0 })} />
              <Tooltip
                contentStyle={{ background: '#1B1F26', border: '1px solid #262B33', borderRadius: 8, fontFamily: 'JetBrains Mono', fontSize: 12 }}
                labelStyle={{ color: '#868C97' }} />
              <Area type="monotone" dataKey="close" stroke="#F0B429" strokeWidth={1.5}
                fill={`url(#priceFill-${symbol})`} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
