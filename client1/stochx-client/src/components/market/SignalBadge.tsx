import { clsx } from 'clsx'

type Signal = 'STRONG BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG SELL'

interface SignalBadgeProps {
  signal: Signal | string | undefined
  size?: 'sm' | 'md'
}

function signalStyle(signal: string) {
  switch (signal) {
    case 'STRONG BUY':  return 'bg-gain text-base font-bold'
    case 'BUY':         return 'bg-gain-dim text-gain font-semibold'
    case 'HOLD':        return 'bg-panel-raised text-muted'
    case 'SELL':        return 'bg-loss-dim text-loss font-semibold'
    case 'STRONG SELL': return 'bg-loss text-base font-bold'
    default:            return 'bg-panel-raised text-faint'
  }
}

export function SignalBadge({ signal, size = 'sm' }: SignalBadgeProps) {
  if (!signal) return <span className="font-mono text-xs text-faint">—</span>
  return (
    <span className={clsx(
      'inline-flex items-center rounded-md font-mono tracking-wide',
      size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-sm',
      signalStyle(signal)
    )}>
      {signal}
    </span>
  )
}

export function SignalDot({ signal }: { signal: string | undefined }) {
  if (!signal) return null
  const color =
    signal === 'STRONG BUY'  ? 'bg-gain' :
    signal === 'BUY'         ? 'bg-gain opacity-70' :
    signal === 'SELL'        ? 'bg-loss opacity-70' :
    signal === 'STRONG SELL' ? 'bg-loss' :
    'bg-muted'
  return (
    <span
      title={signal}
      className={clsx('inline-block h-2 w-2 rounded-full shrink-0', color)}
    />
  )
}