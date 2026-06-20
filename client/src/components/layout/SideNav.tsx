import { NavLink } from 'react-router-dom'
import { LayoutGrid,  History, Wallet, LogOut, LineChart, ArrowLeftRight } from 'lucide-react'
import { clsx } from 'clsx'
import { logout as logoutRequest } from '@/api/auth'
import { useAuthStore } from '@/store/auth'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/trade', label: 'Trade', icon: ArrowLeftRight },
  { to: '/history', label: 'Trade History', icon: History },
  { to: '/portfolio', label: 'Portfolio', icon: Wallet },
  { to: '/chart', label: 'Chart', icon: LineChart },
]

export function SideNav() {
  const logout = useAuthStore((s) => s.logout)

  async function handleLogout() {
    try {
      await logoutRequest()
    } catch {
      // Clear the local session regardless of whether the server call succeeds.
    } finally {
      logout()
    }
  }

  return (
    <nav className="flex h-full w-16 flex-col items-center justify-between border-r border-line bg-panel py-4">
      <div className="flex flex-col items-center gap-6">
        <div className="font-display text-lg font-bold text-amber">SX</div>
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              className={({ isActive }) =>
                clsx(
                  'flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
                  isActive
                    ? 'bg-amber/15 text-amber'
                    : 'text-muted hover:bg-panel-raised hover:text-ink'
                )
              }
            >
              <Icon size={18} strokeWidth={2} />
            </NavLink>
          ))}
        </div>
      </div>

      <button
        onClick={handleLogout}
        title="Log out"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-loss-dim hover:text-loss"
      >
        <LogOut size={18} strokeWidth={2} />
      </button>
    </nav>
  )
}
