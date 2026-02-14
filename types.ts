
export interface StockPrice {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  history: StockPrice[];
  sector: string;
  description: string;
  marketCap: string;
  peRatio: number;
  dividendYield: number;
}

export type OrderDuration = 'INTRADAY' | '1_DAY' | '1_WEEK' | 'CUSTOM';

export interface Order {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'STOP_LIMIT';
  price: number;
  triggerPrice?: number;
  targetPrice?: number;
  leverage: number;
  duration: OrderDuration;
  expiryDate?: number;
  quantity: number;
  filledQuantity: number;
  status: 'PENDING' | 'EXECUTED' | 'CANCELLED' | 'PARTIALLY_FILLED' | 'REJECTED';
  timestamp: number;
  brokerage: number;
}

export interface ProtectedInvestment {
  id: string;
  symbol: string;
  amount: number;
  startPrice: number;
  durationDays: number;
  startTime: number;
  endTime: number;
  status: 'ACTIVE' | 'COMPLETED';
}

export interface Position {
  symbol: string;
  quantity: number;
  averagePrice: number;
}

export interface User {
  name: string;
  email: string;
  balance: number;
  realizedPnL: number;
  positions: Position[];
  protectedInvestments: ProtectedInvestment[];
  watchlist: string[];
  orders: Order[];
}

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
}
