/**
 * Lightweight technical indicators computed client-side from candle closes.
 * These are standard approximations (EMA seeded from the first value rather
 * than an initial SMA) — fine for charting, but if you need values that
 * match a specific provider exactly, compute them server-side instead.
 */

/** Exponential moving average. Returns an array the same length as `values`. */
export function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1)
  const result: number[] = []
  let prev: number | undefined
  for (let i = 0; i < values.length; i++) {
    prev = prev === undefined ? values[i] : values[i] * k + prev * (1 - k)
    result.push(prev)
  }
  return result
}

export interface MacdResult {
  macd: number[]
  signal: number[]
  histogram: number[]
}

/** MACD line (EMA-fast − EMA-slow), signal line, and histogram. */
export function computeMACD(
  closes: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MacdResult {
  const emaFast = ema(closes, fastPeriod)
  const emaSlow = ema(closes, slowPeriod)
  const macd = closes.map((_, i) => emaFast[i] - emaSlow[i])
  const signal = ema(macd, signalPeriod)
  const histogram = macd.map((v, i) => v - signal[i])
  return { macd, signal, histogram }
}

/**
 * Relative Strength Index (Wilder smoothing, default 14-period).
 * The first `period` entries are `null` since there isn't enough data yet.
 */
export function computeRSI(closes: number[], period = 14): (number | null)[] {
  const rsi: (number | null)[] = new Array(closes.length).fill(null)
  if (closes.length <= period) return rsi

  let gains = 0
  let losses = 0
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1]
    if (diff >= 0) gains += diff
    else losses -= diff
  }

  let avgGain = gains / period
  let avgLoss = losses / period
  rsi[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1]
    const gain = diff > 0 ? diff : 0
    const loss = diff < 0 ? -diff : 0
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    rsi[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)
  }

  return rsi
}
