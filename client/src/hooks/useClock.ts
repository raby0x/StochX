import { useEffect, useState } from 'react'

// Server uses local server time (10:01–15:00 Mon–Fri) via new Date().
// The server is running in Nepal (UTC+5:45), so we match that timezone.
// Adjust MARKET_TZ if your server runs in a different timezone.
const MARKET_TZ = 'Asia/Kathmandu'

// Matches server engine/marketHours.js exactly:
// open: hour > 10 || (hour === 10 && min >= 1)
// close: hour > 15 || (hour === 15 && min > 0)
function getMarketStatus(tz: string): { open: boolean; display: string } {
  const now = new Date()

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
    weekday: 'short',
  }).formatToParts(now)

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? ''
  const hour = parseInt(parts.find((p) => p.type === 'hour')?.value ?? '0', 10)
  const minute = parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10)

  const isWeekend = weekday === 'Sat' || weekday === 'Sun'
  const afterOpen = hour > 10 || (hour === 10 && minute >= 1)
  const beforeClose = hour < 15 || (hour === 14 && minute === 59)
  const open = !isWeekend && afterOpen && beforeClose

  const display = now.toLocaleString('en-US', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  return { open, display }
}

export function useClock() {
  const [state, setState] = useState(() => getMarketStatus(MARKET_TZ))

  useEffect(() => {
    const id = setInterval(() => setState(getMarketStatus(MARKET_TZ)), 1000)
    return () => clearInterval(id)
  }, [])

  return { display: state.display, marketOpen: state.open }
}
