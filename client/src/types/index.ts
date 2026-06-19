// ---- Auth ----
export interface User {
  _id: string;
  name: string;
  email: string;
  balance: number;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
}

export interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

export interface VerifyEmailRequest {
  email: string;
  otp: string;
}

// ---- Stock ----
export interface Stock {
  _id: string;
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  dayChange: number; // only in overview response
  rsi?: number;
  macdSignal?: "BUY" | "SELL" | "HOLD";
  compositeSignal?: "STRONG BUY" | "BUY" | "HOLD" | "SELL" | "STRONG SELL";
}

export interface StockDetail {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  listingPrice: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  drift: number;
  volatility: number;
  isActive: boolean;
  rsi?: number;
  macdSignal?: "BUY" | "SELL" | "HOLD";
  compositeSignal?: "STRONG BUY" | "BUY" | "HOLD" | "SELL" | "STRONG SELL";
}

export interface StockFinancials {
  listingPrice: number;
  totalShares: number;
  publicFloat: number;
  listedDate: string;
  revenue: number;
  netProfit: number;
  profitMargin: number;
  eps: number;
  totalAssets: number;
  totalLiabilities: number;
  debtToEquity: number;
  bookValue: number;
  dividendPerShare: number;
  fiscalYearEnd: string;
  peRatio: number;
  pbRatio: number;
  dividendYield: number;
  marketCap: number;
}

export interface PriceHistory {
  symbol: string;
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketOverview {
  topGainers: Stock[];
  topLosers: Stock[];
  mostActive: Stock[];
}

// ---- Trade ----
export type TradeType = "BUY" | "SELL";

export interface Trade {
  _id: string;
  userId: string;
  symbol: string;
  companyName: string;
  type: TradeType;
  qty: number;
  priceAtTrade: number;
  totalValue: number;
  realizedPnL: number | null;
  avgBuyPriceAtSell: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface BuyResponse {
  trade: Trade;
  newBalance: number;
  executedPrice: number;
  totalCost: number;
}

export interface SellResponse {
  trade: Trade;
  newBalance: number;
  executedPrice: number;
  revenue: number;
  realizedPnL: number;
}

export interface TradeRequest {
  symbol: string;
  qty: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// ---- Watchlist ----
export interface WatchlistItem {
  _id: string;
  userId: string;
  symbol: string;
  companyName: string;
  sector: string;
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistDeleteResponse {
  acknowledged: boolean;
  deletedCount: number;
}

// ---- Portfolio ----
export interface Holding {
  _id: string;
  userId?: string;
  symbol: string;
  companyName: string;
  sector?: string;
  qty: number;
  avgBuyPrice: number;
  totalInvested?: number;
  realizedPnL: number;
  livePrice: number;
  currentValue: number;
  unrealizedPnL: number;
  unrealizedPnLPercent?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PortfolioSummary {
  totalHoldings: number;
  totalInvested: number;
  currentValue: number;
  unrealizedPnL: number;
  realizedPnL: number;
  totalPnL: number;
  totalPnLPercent: number;
  cashBalance: number;
  netWorth: number;
}

// ---- WebSocket (for live data if/when available) ----
export type WsChannel = "ticker" | "orderbook" | "trades" | "portfolio";

export interface WsMessage<T = unknown> {
  channel: WsChannel;
  symbol?: string;
  data: T;
}

export interface OrderBookLevel {
  price: number;
  size: number;
}

export interface OrderBookSnapshot {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}

// Legacy alias — kept so AssetList still compiles while it gets migrated to Stock
export type Asset = Stock;
