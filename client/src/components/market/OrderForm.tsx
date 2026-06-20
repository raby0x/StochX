import { useCallback, useEffect, useState } from "react";
import { clsx } from "clsx";
import { buyStock, sellStock } from "@/api/trade";
import { fetchHolding } from "@/api/portfolio";
import { useMarketStore } from "@/store/market";
import type { Holding, TradeType } from "@/types";
import { useClock } from "@/hooks/useClock";

const MIN_QTY = 10;

interface OrderFormProps {
  symbol: string;
}

interface TradeResult {
  type: TradeType;
  qty: number;
  executedPrice: number;
  total: number;
  newBalance: number;
  realizedPnL?: number;
}

export function OrderForm({ symbol }: OrderFormProps) {
  const [side, setSide] = useState<TradeType>("BUY");
  const [qty, setQty] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TradeResult | null>(null);
  const [holding, setHolding] = useState<Holding | null>(null);
  const [holdingLoading, setHoldingLoading] = useState(false);
  const { marketOpen } = useClock();

  const stocks = useMarketStore((s) => s.stocks);
  const livePrice = stocks[symbol]?.currentPrice;

  const refreshHolding = useCallback(() => {
    setHoldingLoading(true);
    fetchHolding(symbol)
      .then(setHolding)
      .catch((err) => {
        // 404 = user doesn't own this stock — not an error worth logging out over
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        if (status === 404 || status === undefined) {
          setHolding(null);
        }
        // For any other status we still just clear holding — never let this crash the page
        setHolding(null);
      })
      .finally(() => setHoldingLoading(false));
  }, [symbol]);

  useEffect(() => {
    setHolding(null);
    setResult(null);
    setError(null);
    setQty("");
    refreshHolding();
  }, [refreshHolding]);

  const qtyNum = parseInt(qty, 10);
  const validQty = !isNaN(qtyNum) && qtyNum >= MIN_QTY;
  const estimatedTotal = validQty && livePrice ? qtyNum * livePrice : null;
  const exceedsHolding =
    side === "SELL" && holding && validQty && qtyNum > holding.qty;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!marketOpen) {
      setError(
        "Market is closed. Orders can only be placed during market hours.",
      );
      return;
    }

    if (!validQty) {
      setError(`Minimum quantity is ${MIN_QTY} shares.`);
      return;
    }
    if (exceedsHolding) {
      setError(`You only own ${holding!.qty} shares of ${symbol}.`);
      return;
    }

    setSubmitting(true);
    try {
      if (side === "BUY") {
        const res = await buyStock({ symbol, qty: qtyNum });
        setResult({
          type: "BUY",
          qty: res.trade.qty,
          executedPrice: res.executedPrice,
          total: res.totalCost,
          newBalance: res.newBalance,
        });
      } else {
        const res = await sellStock({ symbol, qty: qtyNum });
        setResult({
          type: "SELL",
          qty: res.trade.qty,
          executedPrice: res.executedPrice,
          total: res.revenue,
          newBalance: res.newBalance,
          realizedPnL: res.realizedPnL,
        });
        refreshHolding();
      }
      setQty("");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setError(msg ?? "Order failed. Check your balance and holdings.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSideChange(newSide: TradeType) {
    setSide(newSide);
    setResult(null);
    setError(null);
    setQty("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={clsx(
        "flex flex-col gap-3 rounded-xl border border-line bg-panel p-4",
        !marketOpen && "opacity-80 pointer-events-none",
      )}
    >
      <div className="font-display text-sm font-semibold text-ink">
        Place Order
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handleSideChange("BUY")}
          className={clsx(
            "rounded-lg py-2 text-sm font-semibold transition-colors",
            side === "BUY"
              ? "bg-gain text-base"
              : "bg-panel-raised text-muted hover:text-ink",
          )}
        >
          Buy
        </button>
        <button
          type="button"
          onClick={() => handleSideChange("SELL")}
          className={clsx(
            "rounded-lg py-2 text-sm font-semibold transition-colors",
            side === "SELL"
              ? "bg-loss text-base"
              : "bg-panel-raised text-muted hover:text-ink",
          )}
        >
          Sell
        </button>
      </div>

      {/* Holding info — sell side only */}
      {side === "SELL" && (
        <div
          className={clsx(
            "rounded-lg border px-3 py-2 text-xs",
            holding
              ? "border-line bg-panel-raised"
              : "border-amber/30 bg-amber/5",
          )}
        >
          {holdingLoading ? (
            <span className="animate-pulse text-muted">
              Checking your holdings…
            </span>
          ) : holding ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Available to sell</span>
              <div className="text-right">
                <span className="font-mono font-semibold text-ink">
                  {holding.qty} shares
                </span>
                <span className="ml-2 text-muted">
                  avg {holding.avgBuyPrice.toFixed(2)}
                </span>
              </div>
            </div>
          ) : (
            <span className="text-amber">
              You don't own any shares of {symbol}.
            </span>
          )}
        </div>
      )}

      {/* Qty input */}
      <label className="flex flex-col gap-1 text-xs text-muted">
        <span className="flex items-center justify-between">
          Quantity
          <span className="text-faint">min. {MIN_QTY} shares</span>
        </span>
        <div className="flex gap-2">
          <input
            type="number"
            step="1"
            min={MIN_QTY}
            value={qty}
            onChange={(e) => {
              setQty(e.target.value);
              setResult(null);
              setError(null);
            }}
            placeholder={`${MIN_QTY}`}
            className={clsx(
              "flex-1 rounded-lg border bg-panel-raised px-3 py-2 font-mono text-sm text-ink outline-none focus:border-amber",
              exceedsHolding ? "border-loss" : "border-line",
            )}
          />
          {side === "SELL" && holding && (
            <button
              type="button"
              onClick={() => {
                setQty(String(holding.qty));
                setError(null);
                setResult(null);
              }}
              className="rounded-lg border border-line bg-panel-raised px-3 py-2 text-xs text-muted hover:text-ink transition-colors whitespace-nowrap"
            >
              Max
            </button>
          )}
        </div>
        {exceedsHolding && (
          <span className="text-loss">
            Max available: {holding!.qty} shares
          </span>
        )}
      </label>

      {/* Pre-trade summary */}
      {livePrice && (
        <div className="rounded-lg border border-line bg-panel-raised p-3 text-xs space-y-1.5">
          <div className="flex justify-between text-muted">
            <span>Unit price</span>
            <span className="font-mono text-ink">
              {livePrice.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Quantity</span>
            <span className="font-mono text-ink">
              {validQty ? qtyNum : "—"}
            </span>
          </div>
          {side === "SELL" && holding && validQty && (
            <div className="flex justify-between text-muted">
              <span>Remaining after sell</span>
              <span
                className={clsx(
                  "font-mono",
                  holding.qty - qtyNum < 0 ? "text-loss" : "text-ink",
                )}
              >
                {holding.qty - qtyNum} shares
              </span>
            </div>
          )}
          <div className="border-t border-line pt-1.5 flex justify-between font-medium">
            <span className="text-muted">
              {side === "BUY" ? "Estimated cost" : "Estimated proceeds"}
            </span>
            <span
              className={clsx(
                "font-mono",
                estimatedTotal ? "text-ink" : "text-faint",
              )}
            >
              {estimatedTotal
                ? estimatedTotal.toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })
                : "—"}
            </span>
          </div>
          <p className="text-faint">Executes at current market price.</p>
        </div>
      )}

      <button
        type="submit"
        disabled={
          submitting ||
          !validQty ||
          !!exceedsHolding ||
          !marketOpen ||
          (side === "SELL" && !holding && !holdingLoading)
        }
        className={clsx(
          "rounded-lg py-2.5 text-sm font-semibold transition-colors disabled:opacity-40",
          side === "BUY"
            ? "bg-gain text-base hover:opacity-90"
            : "bg-loss text-base hover:opacity-90",
        )}
      >
        {submitting
          ? "Placing…"
          : `${side === "BUY" ? "Buy" : "Sell"} ${symbol}`}
      </button>

      {!marketOpen && (
        <div className="rounded-lg border border-red-600 bg-amber/5 px-3 py-2 text-xl text-semibold">
          Market is closed. Orders can only be placed during market hours only.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-loss/40 bg-loss-dim px-3 py-2 text-xs text-loss">
          {error}
        </div>
      )}

      {result && (
        <div
          className={clsx(
            "rounded-lg border px-3 py-3 text-xs space-y-1.5",
            result.type === "BUY"
              ? "border-gain/40 bg-gain-dim"
              : "border-loss/40 bg-loss-dim",
          )}
        >
          <div
            className={clsx(
              "font-display text-sm font-semibold mb-2",
              result.type === "BUY" ? "text-gain" : "text-loss",
            )}
          >
            {result.type === "BUY"
              ? "✓ Buy order filled"
              : "✓ Sell order filled"}
          </div>
          <div className="flex justify-between text-muted">
            <span>Symbol</span>
            <span className="font-mono text-ink">{symbol}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Qty</span>
            <span className="font-mono text-ink">{result.qty}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Executed price</span>
            <span className="font-mono text-ink">
              {result.executedPrice.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className="flex justify-between font-medium border-t border-line/50 pt-1.5">
            <span className="text-muted">
              {result.type === "BUY" ? "Total cost" : "Total proceeds"}
            </span>
            <span className="font-mono text-ink">
              {result.total.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          {result.realizedPnL !== undefined && (
            <div className="flex justify-between text-muted">
              <span>Realized P&L</span>
              <span
                className={clsx(
                  "font-mono",
                  result.realizedPnL >= 0 ? "text-gain" : "text-loss",
                )}
              >
                {result.realizedPnL >= 0 ? "+" : ""}
                {result.realizedPnL.toFixed(2)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-muted border-t border-line/50 pt-1.5">
            <span>New balance</span>
            <span className="font-mono text-ink">
              {result.newBalance.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>
      )}
    </form>
  );
}
