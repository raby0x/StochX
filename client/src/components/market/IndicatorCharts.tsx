import { useMemo } from 'react'
import { ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { computeMACD, computeRSI } from '@/utils/indicators'
import { Skeleton } from '@/components/ui/Skeleton'
import type { PriceHistory } from '@/types'

interface IndicatorChartsProps {
  candles: PriceHistory[]
  loading?: boolean
}

const AXIS_STYLE = { fill: '#868C97', fontSize: 11, fontFamily: 'JetBrains Mono' }
const TOOLTIP_STYLE = {
  background: '#1B1F26', border: '1px solid #262B33',
  borderRadius: 8, fontFamily: 'JetBrains Mono', fontSize: 12,
}

function IndicatorSkeleton({ label }: { label: string }) {
  return (
    <div className="flex h-48 flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div className="border-b border-line px-4 py-2 font-display text-sm font-semibold text-ink">{label}</div>
      <div className="flex flex-1 items-end gap-1 p-4">
        {Array.from({ length: 20 }).map((_, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded"
            style={{ height: `${20 + Math.abs(Math.sin(i * 0.7)) * 60}%` }}
          />
        ))}
      </div>
    </div>
  )
}

export function IndicatorCharts({ candles, loading }: IndicatorChartsProps) {
  const { macdData, rsiData } = useMemo(() => {
    if (candles.length < 27) return { macdData: [], rsiData: [] }

    const closes = candles.map((c) => c.close)
    const { macd, signal, histogram } = computeMACD(closes)
    const rsi = computeRSI(closes)
    const labels = candles.map((c) =>
      new Date(c.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    )

    return {
      macdData: labels.map((time, i) => ({ time, macd: macd[i], signal: signal[i], histogram: histogram[i] })),
      rsiData: labels.map((time, i) => ({ time, rsi: rsi[i] })),
    }
  }, [candles])

  if (loading || macdData.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <IndicatorSkeleton label="MACD (12, 26, 9)" />
        <IndicatorSkeleton label="RSI (14)" />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* MACD */}
      <div className="flex h-48 flex-col rounded-xl border border-line bg-panel">
        <div className="border-b border-line px-4 py-2 font-display text-sm font-semibold text-ink">
          MACD <span className="font-mono text-xs text-muted">(12, 26, 9)</span>
        </div>
        <div className="p-2" style={{ minHeight: 160 }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={160}>
            <ComposedChart data={macdData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="time" tick={AXIS_STYLE} axisLine={{ stroke: '#262B33' }} tickLine={false} minTickGap={40} />
              <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: '#868C97' }} />
              <ReferenceLine y={0} stroke="#262B33" />
              <Bar dataKey="histogram" fill="#34D39966" isAnimationActive={false} />
              <Line type="monotone" dataKey="macd" stroke="#F0B429" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="signal" stroke="#868C97" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RSI */}
      <div className="flex h-48 flex-col rounded-xl border border-line bg-panel">
        <div className="border-b border-line px-4 py-2 font-display text-sm font-semibold text-ink">
          RSI <span className="font-mono text-xs text-muted">(14)</span>
        </div>
        <div className="p-2" style={{ minHeight: 160 }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={160}>
            <ComposedChart data={rsiData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="time" tick={AXIS_STYLE} axisLine={{ stroke: '#262B33' }} tickLine={false} minTickGap={40} />
              <YAxis domain={[0, 100]} tick={AXIS_STYLE} axisLine={false} tickLine={false} width={50} ticks={[30, 50, 70]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: '#868C97' }} />
              <ReferenceLine y={70} stroke="#F2545B" strokeDasharray="4 4" label={{ value: 'OB', fill: '#F2545B', fontSize: 10 }} />
              <ReferenceLine y={30} stroke="#34D399" strokeDasharray="4 4" label={{ value: 'OS', fill: '#34D399', fontSize: 10 }} />
              <Line type="monotone" dataKey="rsi" stroke="#F0B429" strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
