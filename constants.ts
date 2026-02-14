
import { Stock, MarketIndex } from './types';

export const INITIAL_USER_BALANCE = 0; // New accounts start with zero balance

export const MOCK_STOCKS: Stock[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    price: 2450.50,
    change: 12.40,
    changePercent: 0.51,
    sector: 'Energy',
    description: 'Reliance Industries Limited is an Indian multinational conglomerate company, headquartered in Mumbai.',
    marketCap: '16.5T',
    peRatio: 25.4,
    dividendYield: 0.3,
    history: []
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    price: 3420.15,
    change: -45.20,
    changePercent: -1.30,
    sector: 'IT Services',
    description: 'TCS is an Indian multinational information technology services and consulting company.',
    marketCap: '12.8T',
    peRatio: 30.2,
    dividendYield: 1.1,
    history: []
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd.',
    price: 1650.75,
    change: 5.30,
    changePercent: 0.32,
    sector: 'Banking',
    description: 'HDFC Bank Limited is an Indian banking and financial services company.',
    marketCap: '9.2T',
    peRatio: 18.5,
    dividendYield: 0.9,
    history: []
  },
  {
    symbol: 'INFY',
    name: 'Infosys Limited',
    price: 1540.20,
    change: 22.10,
    changePercent: 1.45,
    sector: 'IT Services',
    description: 'Infosys is a global leader in next-generation digital services and consulting.',
    marketCap: '6.4T',
    peRatio: 24.1,
    dividendYield: 2.2,
    history: []
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd.',
    price: 940.30,
    change: -2.40,
    changePercent: -0.25,
    sector: 'Banking',
    description: 'ICICI Bank is a leading private sector bank in India.',
    marketCap: '6.5T',
    peRatio: 17.8,
    dividendYield: 0.8,
    history: []
  },
  {
    symbol: 'ZOMATO',
    name: 'Zomato Limited',
    price: 124.50,
    change: 4.20,
    changePercent: 3.49,
    sector: 'Internet',
    description: 'Zomato is an Indian multinational restaurant aggregator and food delivery company.',
    marketCap: '1.1T',
    peRatio: -120.4,
    dividendYield: 0.0,
    history: []
  }
];

export const MARKET_INDICES: MarketIndex[] = [
  { symbol: 'NIFTY50', name: 'NIFTY 50', value: 21710.80, change: 124.50, changePercent: 0.58 },
  { symbol: 'SENSEX', name: 'SENSEX', value: 71892.42, change: 440.12, changePercent: 0.61 },
  { symbol: 'BANKNIFTY', name: 'NIFTY BANK', value: 48125.30, change: -120.40, changePercent: -0.25 }
];

export const generateMockHistory = (basePrice: number, timeframe: string = '1D') => {
  const history = [];
  let currentPrice = basePrice;
  const now = new Date();
  
  let points = 24;
  let intervalMs = 3600000; // 1 hour for 1D
  let formatOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

  switch (timeframe) {
    case '5D':
      points = 40;
      intervalMs = 3600000 * 3; // every 3 hours
      formatOptions = { weekday: 'short', hour: '2-digit' };
      break;
    case '1M':
      points = 30;
      intervalMs = 86400000; // 1 day
      formatOptions = { day: '2-digit', month: 'short' };
      break;
    case '3M':
      points = 60;
      intervalMs = 86400000 * 1.5;
      formatOptions = { month: 'short', day: '2-digit' };
      break;
    case '6M':
      points = 180;
      intervalMs = 86400000;
      formatOptions = { month: 'short' };
      break;
    case '1Y':
      points = 365;
      intervalMs = 86400000;
      formatOptions = { month: 'short', year: '2-digit' };
      break;
    case 'ALL':
      points = 500;
      intervalMs = 86400000 * 2;
      formatOptions = { month: 'short', year: '2-digit' };
      break;
  }
  
  for (let i = points; i >= 0; i--) {
    const date = new Date(now.getTime() - i * intervalMs);
    const time = date.toLocaleTimeString([], formatOptions);
    const volatility = basePrice * (timeframe === '1D' ? 0.005 : 0.02);
    const open = currentPrice + (Math.random() - 0.5) * volatility;
    const close = open + (Math.random() - 0.5) * volatility;
    const high = Math.max(open, close) + Math.random() * volatility * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * 0.5;
    
    history.push({
      time,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: Math.floor(Math.random() * 1000000)
    });
    currentPrice = close;
  }
  return history;
};
