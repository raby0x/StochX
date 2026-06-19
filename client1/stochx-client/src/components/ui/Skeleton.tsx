import type { HTMLAttributes } from "react";

/** Inline shimmer block — drop-in replacement for loading text */
export function Skeleton({
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`skeleton ${className}`}
      {...props}
    />
  )
}

/** Full-page app preloader shown while auth store rehydrates */
export function AppPreloader() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-base">
      <div className="app-spinner" />
      <span className="font-display text-sm font-semibold tracking-wide text-muted">
        STOCH<span style={{ color: 'var(--color-amber)' }}>X</span>
      </span>
    </div>
  )
}

/** Panel-level skeleton card for charts / tables */
export function PanelSkeleton({ height = 200, label }: { height?: number; label?: string }) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl border border-line bg-panel"
      style={{ minHeight: height }}
    >
      {label && (
        <div className="border-b border-line px-4 py-3">
          <Skeleton className="h-4 w-32" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-4/6" />
        <div className="mt-auto">
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  )
}

/** Row skeleton for tables */
export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-b border-line/60">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className="h-3 w-full" />
        </td>
      ))}
    </tr>
  )
}
