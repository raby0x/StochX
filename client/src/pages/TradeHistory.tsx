import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { fetchTradeHistory, fetchTradeHistoryBySymbol } from "@/api/trade";
import { TableRowSkeleton } from "@/components/ui/Skeleton";
import type { Pagination, Trade } from "@/types";

export function TradeHistory() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // const [symbolInput, setSymbolInput] = useState("");
  const [symbol, setSymbol] = useState("");

  useEffect(() => {
    if (symbol.length < 4) return;

    setLoading(true);
    setError(false);

    fetchTradeHistoryBySymbol(symbol)
      .then(({ trades }) => {
        setTrades(trades);
        setPagination(null);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [symbol]);

  useEffect(() => {

    setLoading(true);
    setError(false);

    fetchTradeHistory(page)
      .then(({ trades, pagination }) => {
        setTrades(trades);
        setPagination(pagination);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink">
          Trade History
        </h1>
        <p className="text-sm text-muted">Your executed buy and sell orders.</p>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="text"
          value={symbol}
          onChange={(e) => {
            setSymbol(e.target.value.toUpperCase());
            setPage(1);
          }}
          placeholder="Filter by symbol…"
          className="rounded-lg border border-line bg-panel-raised px-3 py-2 font-mono text-sm text-ink outline-none focus:border-amber w-48"
        />
        {symbol && (
          <button
            onClick={() => {
              setSymbol("");
              setPage(1);
            }}
            className="text-xs text-muted hover:text-ink"
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <p className="text-sm text-amber">Couldn't reach /trade/history.</p>
      )}

      <div className="overflow-hidden rounded-xl border border-line bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Symbol</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Total value</th>
              <th className="px-4 py-3">Realized P&L</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {loading &&
              Array.from({ length: 8 }).map((_, i) => (
                <TableRowSkeleton key={i} cols={7} />
              ))}

            {!loading && !error && trades.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-sm text-muted font-sans"
                >
                  No trades found.
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              trades.map((trade) => (
                <tr
                  key={trade._id}
                  className="border-b border-line/60 hover:bg-panel-raised transition-colors"
                >
                  <td className="px-4 py-3 text-muted text-xs">
                    {new Date(trade.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-sans font-medium text-ink">
                      {trade.symbol}
                    </div>
                    <div className="font-sans text-xs text-muted">
                      {trade.companyName}
                    </div>
                  </td>
                  <td
                    className={clsx(
                      "px-4 py-3",
                      trade.type === "BUY" ? "text-gain" : "text-loss",
                    )}
                  >
                    {trade.type}
                  </td>
                  <td className="px-4 py-3 text-ink">{trade.qty}</td>
                  <td className="px-4 py-3 text-ink">
                    {trade.priceAtTrade.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-ink">
                    {trade.totalValue.toFixed(2)}
                  </td>
                  <td
                    className={clsx(
                      "px-4 py-3",
                      trade.realizedPnL === null
                        ? "text-muted"
                        : trade.realizedPnL >= 0
                          ? "text-gain"
                          : "text-loss",
                    )}
                  >
                    {trade.realizedPnL === null
                      ? "—"
                      : `${trade.realizedPnL >= 0 ? "+" : ""}${trade.realizedPnL.toFixed(2)}`}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && !symbol && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">
            Page {pagination.page} of {pagination.pages} ({pagination.total}{" "}
            trades)
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-lg border border-line px-3 py-1.5 text-muted hover:text-ink disabled:opacity-50"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={page === pagination.pages}
              className="rounded-lg border border-line px-3 py-1.5 text-muted hover:text-ink disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
