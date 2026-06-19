import { memo, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { SideNav } from '@/components/layout/SideNav'
import { TickerTape } from '@/components/layout/TickerTape'
import { useAuthStore } from '@/store/auth'
import { useClock } from '@/hooks/useClock'
import { useWatchlistSeed } from '@/hooks/useWatchlist'
import { fetchStocks } from '@/api/market'
import { useMarketStore } from '@/store/market'
import { clsx } from 'clsx'

// Isolated so the 1-second clock tick never re-renders the whole shell
const HeaderRight = memo(function HeaderRight() {
  const user = useAuthStore((s) => s.user)
  const { display, marketOpen } = useClock()
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1.5">
        <span className={clsx('h-2 w-2 rounded-full', marketOpen ? 'bg-gain animate-pulse' : 'bg-loss')} />
        <span className={clsx('text-[16px] font-medium', marketOpen ? 'text-gain' : 'text-loss')}>
          {marketOpen ? 'Market Open' : 'Market Closed'}
        </span>
      </div>
      <span className="font-mono text-[16px] text-white tabular-nums">{display}</span>
      <span className="font-mono text-[16px] text-white">{user?.name ?? user?.email ?? '—'}</span>
    </div>
  )
})

export function AppShell() {
  const setStocks = useMarketStore((s) => s.setStocks)

  // Single source of truth for stocks — Dashboard & Trading no longer fetch independently
  useEffect(() => {
    fetchStocks().then(setStocks).catch(() => {})
  }, [setStocks])

  // Seed watchlist into global store once on mount
  useWatchlistSeed()

  return (
    <div className="flex h-screen flex-col bg-base text-ink">
      <TickerTape />
      <div className="flex flex-1 overflow-hidden">
        <SideNav />
        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-6 py-3">
            <span className="font-display text-2xl font-semibold tracking-wide text-muted">
              STOCH<span className="text-amber">X</span>
            </span>
            <HeaderRight />
          </header>
          <main className="flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
