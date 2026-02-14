import React, { useState, useEffect, useMemo, createContext, useContext, useRef } from 'react';
import { 
  HashRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useLocation, 
  useNavigate,
  useParams
} from 'react-router-dom';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Briefcase, 
  Star, 
  History, 
  User as UserIcon, 
  Search, 
  Bell, 
  Menu, 
  X, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ChevronRight, 
  ChevronLeft,
  Eye,
  EyeOff,
  DollarSign,
  Moon,
  Sun,
  LogOut,
  Zap,
  Activity,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Ban,
  ShieldAlert,
  Layers,
  Calculator,
  ArrowUpCircle,
  ArrowDownCircle,
  Loader2,
  Wallet as WalletIcon,
  PieChart,
  ArrowDownToLine,
  ArrowUpFromLine,
  ShieldX,
  Plus,
  ArrowUp,
  Target,
  Timer
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

import { Stock, Order, Position, User, MarketIndex, ProtectedInvestment, OrderDuration } from './types';
import { MOCK_STOCKS, MARKET_INDICES, INITIAL_USER_BALANCE, generateMockHistory } from './constants';
import { getStockQuote } from './services/market';
import { auth } from './services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

// --- Context ---
interface AppContextType {
  user: User;
  stocks: Stock[];
  indices: MarketIndex[];
  darkMode: boolean;
  toggleDarkMode: () => void;
  placeOrder: (order: Omit<Order, 'id' | 'status' | 'timestamp' | 'filledQuantity' | 'brokerage'>) => void;
  squareOffPosition: (symbol: string) => void;
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  isLoggedIn: boolean;
  loadingAuth: boolean;
  logout: () => void;
  refreshStockData: (symbol: string) => Promise<any | null>;
  deposit: (amount: number) => void;
  withdraw: (amount: number) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

// --- Helper Components ---

const LiveValue = ({ value, prefix = '₹', suffix = '', colorize = true, decimals = 2 }: { value: number, prefix?: string, suffix?: string, colorize?: boolean, decimals?: number }) => {
  const prevValueRef = useRef(value);
  const [pulse, setPulse] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (value > prevValueRef.current + 0.01) {
      setPulse('up');
      setTimeout(() => setPulse(null), 800);
    } else if (value < prevValueRef.current - 0.01) {
      setPulse('down');
      setTimeout(() => setPulse(null), 800);
    }
    prevValueRef.current = value;
  }, [value]);

  const colorClass = !colorize ? '' : value > 0 ? 'text-emerald-500 font-bold' : value < 0 ? 'text-rose-500 font-bold' : 'text-slate-500';
  const pulseClass = pulse === 'up' ? 'bg-emerald-500/10' : pulse === 'down' ? 'bg-rose-500/10' : '';

  return (
    <span className={`transition-all duration-300 rounded-lg px-1 tabular-nums ${colorClass} ${pulseClass}`}>
      {value < 0 ? '-' : ''}{prefix}{Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
};

// --- Mobile Bottom Navigation ---
const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { icon: LayoutDashboard, label: 'Market', path: '/' },
    { icon: Briefcase, label: 'Holdings', path: '/portfolio' },
    { icon: Star, label: 'Wishlist', path: '/watchlist' },
    { icon: History, label: 'Ledger', path: '/orders' },
    { icon: WalletIcon, label: 'Wallet', path: '/wallet' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-around items-center px-1 py-2 pb-safe z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link 
            key={item.path} 
            to={item.path} 
            className={`flex flex-col items-center gap-0.5 flex-1 transition-all ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
          >
            <item.icon size={20} className={isActive ? 'scale-110' : ''} />
            <span className="text-[9px] font-black uppercase tracking-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

// --- Mobile Dashboard ---
const Dashboard = () => {
  const { stocks, indices, user } = useApp();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3 pb-24 px-4 pt-3">
        {/* Indices Section */}
        <div className="flex gap-2.5 overflow-x-auto hide-scrollbar -mx-4 px-4 pb-1">
          {indices.map(idx => (
            <div 
              key={idx.symbol} 
              onClick={() => navigate(`/stock/${idx.symbol}`)}
              className="min-w-[130px] bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
            >
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest truncate">{idx.name}</p>
              <div className="mt-1">
                <span className="text-xs font-black tabular-nums block"><LiveValue value={idx.value} prefix="" colorize={false} /></span>
                <span className={`text-[9px] font-bold ${idx.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {idx.change >= 0 ? '+' : ''}{idx.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Portfolio Mini Card */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
           <div>
             <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Live Funds</h4>
             <p className="text-xl font-black">₹{user.balance.toLocaleString()}</p>
           </div>
           <Link to="/wallet" className="w-9 h-9 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center">
             <Plus size={20} />
           </Link>
        </div>

        {/* Stock List Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-black text-[10px] uppercase text-slate-500 tracking-widest">Market Watch</h3>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            {stocks.map((stock, i) => (
              <div 
                key={stock.symbol}
                onClick={() => navigate(`/stock/${stock.symbol}`)}
                className={`flex items-center justify-between p-3.5 active:bg-slate-50 dark:active:bg-slate-800 transition-colors ${i !== stocks.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-indigo-600/10 rounded-xl flex items-center justify-center font-black text-indigo-600 text-xs">
                    {stock.symbol.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-sm">{stock.symbol}</h4>
                    <p className="text-[9px] text-slate-400 font-bold truncate max-w-[100px]">{stock.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black tabular-nums"><LiveValue value={stock.price} prefix="₹" colorize={false} /></p>
                  <p className={`text-[9px] font-bold ${stock.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Compact Mobile Order Form ---
const OrderForm: React.FC<{ stock: Stock }> = ({ stock }) => {
  const { placeOrder, user } = useApp();
  const [type, setType] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [duration, setDuration] = useState<OrderDuration>('INTRADAY');
  const [qty, setQty] = useState('1');
  const [limitPrice, setLimitPrice] = useState(stock.price.toString());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const quantity = parseInt(qty) || 0;
  const executionPrice = orderType === 'MARKET' ? stock.price : parseFloat(limitPrice) || stock.price;
  const total = executionPrice * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;
    setLoading(true);
    placeOrder({ 
      symbol: stock.symbol, 
      type, 
      orderType, 
      price: executionPrice, 
      leverage: duration === 'INTRADAY' ? 5 : 1, 
      duration, 
      quantity 
    });
    setMessage(`✓ Placed`);
    setLoading(false);
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="space-y-3 bg-white dark:bg-slate-900 animate-slide-up">
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        <button onClick={() => setType('BUY')} className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${type === 'BUY' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500'}`}>Buy</button>
        <button onClick={() => setType('SELL')} className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${type === 'SELL' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500'}`}>Sell</button>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
          <button onClick={() => setOrderType('MARKET')} className={`flex-1 py-1.5 rounded-md text-[8px] font-black uppercase ${orderType === 'MARKET' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-500'}`}>Market</button>
          <button onClick={() => setOrderType('LIMIT')} className={`flex-1 py-1.5 rounded-md text-[8px] font-black uppercase ${orderType === 'LIMIT' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-500'}`}>Limit</button>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
          <button onClick={() => setDuration('INTRADAY')} className={`flex-1 py-1.5 rounded-md text-[8px] font-black uppercase ${duration === 'INTRADAY' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-500'}`}>Intraday</button>
          <button onClick={() => setDuration('1_DAY')} className={`flex-1 py-1.5 rounded-md text-[8px] font-black uppercase ${duration === '1_DAY' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-500'}`}>Delivery</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="relative">
           <label className="text-[8px] font-black text-slate-400 uppercase ml-1 mb-0.5 block">Qty</label>
           <input 
              type="text" 
              inputMode="numeric"
              value={qty} 
              onChange={e => setQty(e.target.value.replace(/[^0-9]/g, ''))}
              className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-[11px] font-black outline-none border-2 border-transparent focus:border-indigo-500"
           />
        </div>
        <div className="relative">
           <label className="text-[8px] font-black text-slate-400 uppercase ml-1 mb-0.5 block">Price</label>
           <input 
              type="text" 
              inputMode="decimal"
              disabled={orderType === 'MARKET'}
              value={orderType === 'MARKET' ? stock.price.toFixed(2) : limitPrice} 
              onChange={e => setLimitPrice(e.target.value.replace(/[^0-9.]/g, ''))}
              className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-[11px] font-black outline-none border-2 border-transparent focus:border-indigo-500 disabled:opacity-50"
           />
        </div>
      </div>

      <div className="flex items-center justify-between px-1">
        <div className="flex flex-col">
          <span className="text-[8px] font-black text-slate-400 uppercase">Est. Margin</span>
          <span className="text-xs font-black">₹{total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[8px] font-black text-slate-400 uppercase">Funds</span>
          <span className="text-[10px] font-bold text-slate-500">₹{user.balance.toLocaleString()}</span>
        </div>
      </div>

      <button 
        onClick={handleSubmit}
        disabled={loading}
        className={`w-full py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] text-white shadow-lg active:scale-95 transition-all ${message ? 'bg-emerald-500' : (type === 'BUY' ? 'bg-indigo-600 shadow-indigo-600/20' : 'bg-rose-600 shadow-rose-600/20')}`}
      >
        {message || (loading ? 'Wait...' : `Place ${type}`)}
      </button>
    </div>
  );
};

// --- Stock Details Mobile View ---
const StockDetails = () => {
  const { symbol } = useParams();
  const { stocks, indices, user, refreshStockData } = useApp();
  const navigate = useNavigate();
  
  const stock = [...stocks, ...indices.map(i => ({...i, price: i.value, sector: 'Market Index', description: '', history: [], marketCap: '-', peRatio: 0, dividendYield: 0}))].find(s => s.symbol === symbol);
  const position = user.positions.find(p => p.symbol === symbol);
  const livePnL = position ? (stock!.price - position.averagePrice) * position.quantity : 0;

  useEffect(() => {
    const interval = setInterval(() => symbol && refreshStockData(symbol), 3000);
    return () => clearInterval(interval);
  }, [symbol, refreshStockData]);

  if (!stock) return <div className="p-10 text-center font-black uppercase text-xs">No Access</div>;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 overflow-hidden relative">
      {/* Fixed Header */}
      <header className="px-4 py-3 flex items-center justify-between border-b dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="p-1.5 -ml-1 text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <h2 className="font-black text-xs uppercase tracking-widest">{stock.symbol}</h2>
          <p className="text-[8px] text-slate-400 font-bold truncate max-w-[140px]">{stock.name}</p>
        </div>
        <div className="w-8"></div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto hide-scrollbar px-4 pt-4 pb-60 space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-[8px] font-black text-slate-400 uppercase mb-0.5 tracking-tight">Last Traded Price</p>
            <div className="text-3xl font-black tabular-nums tracking-tighter"><LiveValue value={stock.price} prefix="₹" colorize={false}/></div>
          </div>
          <div className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${stock.change >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {stock.change >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
          </div>
        </div>

        {/* Compact Chart */}
        <div className="h-[200px] w-full bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-1 border border-slate-100 dark:border-slate-800 shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stock.history}>
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888810" />
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} orientation="right" tick={{fontSize: 8, fontWeight:900, fill: '#64748b'}} axisLine={false} tickLine={false}/>
              <Tooltip 
                contentStyle={{borderRadius:'12px', border:'none', fontSize:'9px', fontWeight:900, background: '#1e293b', color: '#fff', padding: '6px'}} 
                itemStyle={{padding: 0}}
              />
              <Area type="monotone" dataKey="close" stroke="#4f46e5" fillOpacity={1} fill="url(#chartGradient)" strokeWidth={2.5} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Live Position Card */}
        {position && (
          <div className="bg-slate-900 dark:bg-slate-900 p-3.5 rounded-2xl text-white shadow-md flex items-center justify-between border border-indigo-500/30">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-500/20 rounded-xl">
                <Target className="text-indigo-400" size={16} />
              </div>
              <div>
                <p className="text-[7px] font-black text-indigo-400 uppercase tracking-widest">Holdings</p>
                <p className="text-[10px] font-black">{position.quantity} @ ₹{position.averagePrice}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[7px] font-black text-slate-500 uppercase mb-0.5">Unrealized P&L</p>
              <div className="text-xs font-black tabular-nums">
                <LiveValue value={livePnL} prefix={livePnL >= 0 ? '+₹' : '-₹'} />
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 pb-2">
           <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border dark:border-slate-800">
             <span className="text-[8px] text-slate-400 font-black uppercase">Market Cap</span>
             <p className="text-[10px] font-black">{stock.marketCap}</p>
           </div>
           <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border dark:border-slate-800">
             <span className="text-[8px] text-slate-400 font-black uppercase">Sector</span>
             <p className="text-[10px] font-black text-indigo-500">{stock.sector}</p>
           </div>
           <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border dark:border-slate-800">
             <span className="text-[8px] text-slate-400 font-black uppercase">P/E Ratio</span>
             <p className="text-[10px] font-black">{stock.peRatio}</p>
           </div>
           <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border dark:border-slate-800">
             <span className="text-[8px] text-slate-400 font-black uppercase">Yield</span>
             <p className="text-[10px] font-black">{stock.dividendYield}%</p>
           </div>
        </div>
      </div>

      {/* Fixed Bottom Action Drawer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 pb-safe z-30 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
        <OrderForm stock={stock as any}/>
      </div>
    </div>
  );
};

// --- Mobile Portfolio (Optimized) ---
const Portfolio = () => {
  const { user, stocks, squareOffPosition } = useApp();
  const totalVal = user.positions.reduce((acc, pos) => {
    const s = stocks.find(x => x.symbol === pos.symbol);
    return acc + (s?.price || pos.averagePrice) * pos.quantity;
  }, 0);
  const totalPnL = user.positions.reduce((acc, pos) => {
    const s = stocks.find(x => x.symbol === pos.symbol);
    return acc + ((s?.price || pos.averagePrice) - pos.averagePrice) * pos.quantity;
  }, 0);

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="px-4 py-5 bg-white dark:bg-slate-900 border-b dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
           <div><p className="text-[9px] font-black text-slate-400 uppercase mb-0.5">Asset Value</p><p className="text-xl font-black">₹{totalVal.toLocaleString()}</p></div>
           <div className="text-right">
             <p className="text-[9px] font-black text-slate-400 uppercase mb-0.5">Live P&L</p>
             <p className={`text-xl font-black ${totalPnL >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
               {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(0)}
             </p>
           </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto hide-scrollbar p-3 pb-24 space-y-2">
        {user.positions.map(pos => {
          const s = stocks.find(x => x.symbol === pos.symbol);
          const current = s?.price || pos.averagePrice;
          const pnl = (current - pos.averagePrice) * pos.quantity;
          return (
            <div key={pos.symbol} className="bg-white dark:bg-slate-900 p-3.5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <h4 className="font-black text-xs uppercase">{pos.symbol}</h4>
                <p className="text-[8px] font-bold text-slate-400 tracking-wider uppercase">Qty: {pos.quantity} • Avg: ₹{pos.averagePrice}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-xs font-black ${pnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                   {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
                </span>
                <button onClick={() => squareOffPosition(pos.symbol)} className="text-[8px] font-black uppercase text-rose-500 bg-rose-50 dark:bg-rose-900/10 px-2.5 py-1 rounded-full border border-rose-100 dark:border-rose-900/20">Exit</button>
              </div>
            </div>
          );
        })}
        {user.positions.length === 0 && (
          <div className="py-20 text-center opacity-30 flex flex-col items-center">
            <Briefcase size={40} className="mb-2" />
            <p className="text-[9px] font-black uppercase tracking-widest">Portfolio Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Mobile Ledger (Optimized) ---
const Ledger = () => {
  const { user } = useApp();
  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="p-4 border-b dark:border-slate-800 bg-white dark:bg-slate-900"><h2 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-500 text-center">Trade History</h2></div>
      <div className="flex-1 overflow-y-auto hide-scrollbar p-3 pb-24 space-y-2">
        {user.orders.map(o => (
          <div key={o.id} className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className={`p-1.5 rounded-lg ${o.type === 'BUY' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'}`}>
                {o.type === 'BUY' ? <ArrowUpRight size={14}/> : <ArrowDownLeft size={14}/>}
              </div>
              <div>
                <h4 className="font-black text-[11px] leading-tight">{o.symbol}</h4>
                <p className="text-[8px] text-slate-400 font-bold uppercase">{o.quantity} Units • {o.status}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-black text-[11px]">₹{o.price.toFixed(2)}</p>
              <p className="text-[7px] text-slate-400 font-bold">{new Date(o.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Mobile Wallet (Optimized) ---
const Wallet = () => {
  const { user, deposit } = useApp();
  const [amt, setAmt] = useState('');
  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex-1 overflow-y-auto hide-scrollbar p-5 pb-24 space-y-5">
        <div className="bg-slate-900 p-6 rounded-[35px] text-white shadow-xl relative overflow-hidden">
           <p className="text-[8px] font-black uppercase opacity-60 mb-1 tracking-[0.2em]">Live Balance</p>
           <p className="text-4xl font-black">₹{user.balance.toLocaleString()}</p>
           <div className="mt-4 flex items-center gap-1.5 text-emerald-400 text-[8px] font-black uppercase tracking-widest">
             <ShieldAlert size={12} className="text-emerald-400" /> Account Fully Secured
           </div>
           <WalletIcon size={100} className="absolute -right-4 -bottom-4 opacity-5 rotate-12" />
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-[35px] border dark:border-slate-800 shadow-sm space-y-3">
          <div>
            <label className="text-[9px] font-black text-slate-400 uppercase block mb-2 ml-1 tracking-widest">Quick Deposit</label>
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl font-black text-slate-300">₹</span>
              <input 
                value={amt} 
                onChange={e=>setAmt(e.target.value.replace(/[^0-9]/g, ''))} 
                placeholder="0" 
                inputMode="numeric"
                className="w-full pl-12 pr-5 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xl font-black outline-none border-2 border-transparent focus:border-indigo-500" 
              />
            </div>
          </div>
          <button 
            onClick={() => {deposit(Number(amt)); setAmt('');}} 
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            Deposit Funds
          </button>
        </div>
      </div>
    </div>
  );
};

// --- App Provider & Simulation Logic ---
const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('nexus_user_v9');
    return saved ? JSON.parse(saved) : {
      name: 'Trader', email: '', balance: INITIAL_USER_BALANCE, realizedPnL: 0,
      positions: [], protectedInvestments: [], watchlist: ['RELIANCE', 'TCS', 'NIFTY50'], orders: []
    };
  });

  const [stocks, setStocks] = useState<Stock[]>(() => MOCK_STOCKS.map(s => ({ ...s, history: generateMockHistory(s.price, '1D') })));
  const [indices, setIndices] = useState<MarketIndex[]>(MARKET_INDICES);
  const [darkMode, setDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) { setIsLoggedIn(true); setUser(prev => ({ ...prev, email: fbUser.email || '' })); }
      else { setIsLoggedIn(false); }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => { localStorage.setItem('nexus_user_v9', JSON.stringify(user)); }, [user]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => prev.map(s => ({ ...s, price: parseFloat((s.price + (Math.random() - 0.5) * (s.price * 0.001)).toFixed(2)) })));
      setIndices(prev => prev.map(idx => ({ ...idx, value: parseFloat((idx.value + (Math.random() - 0.5) * (idx.value * 0.0005)).toFixed(2)) })));
      
      setUser(prev => {
        const pending = prev.orders.filter(o => o.status === 'PENDING');
        if (pending.length === 0) return prev;
        let balance = prev.balance;
        let positions = [...prev.positions];
        let orders = [...prev.orders];
        let changed = false;

        orders = orders.map(o => {
          if (o.status !== 'PENDING') return o;
          const sec = [...stocks, ...indices.map(i => ({symbol: i.symbol, price: i.value}))].find(s => s.symbol === o.symbol);
          if (!sec) return o;
          
          let shouldExecute = false;
          if (o.orderType === 'MARKET') shouldExecute = true;
          else if (o.orderType === 'LIMIT') {
             if (o.type === 'BUY' && sec.price <= o.price) shouldExecute = true;
             if (o.type === 'SELL' && sec.price >= o.price) shouldExecute = true;
          }

          if (shouldExecute) {
            const marginMultiplier = o.duration === 'INTRADAY' ? 0.2 : 1.0;
            const cost = sec.price * o.quantity * marginMultiplier;
            if (o.type === 'BUY') {
               if (balance >= cost) {
                 changed = true; balance -= cost;
                 const idx = positions.findIndex(p => p.symbol === o.symbol);
                 if (idx > -1) positions[idx].quantity += o.quantity;
                 else positions.push({ symbol: o.symbol, quantity: o.quantity, averagePrice: sec.price });
                 return { ...o, status: 'EXECUTED', price: sec.price };
               }
            } else {
               const idx = positions.findIndex(p => p.symbol === o.symbol);
               if (idx > -1 && positions[idx].quantity >= o.quantity) {
                 changed = true; balance += (sec.price * o.quantity);
                 if (positions[idx].quantity === o.quantity) positions.splice(idx, 1);
                 else positions[idx].quantity -= o.quantity;
                 return { ...o, status: 'EXECUTED', price: sec.price };
               }
            }
          }
          return o;
        });
        return changed ? { ...prev, balance, positions, orders } : prev;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [stocks, indices]);

  const placeOrder = (data: any) => {
    const order: Order = { ...data, id: Math.random().toString(36).substr(2, 9), status: 'PENDING', timestamp: Date.now(), filledQuantity: 0, brokerage: 0 };
    setUser(prev => ({ ...prev, orders: [order, ...prev.orders] }));
  };

  return (
    <AppContext.Provider value={{ 
      user, stocks, indices, darkMode, toggleDarkMode: () => setDarkMode(!darkMode), 
      placeOrder, isLoggedIn, loadingAuth, logout: () => signOut(auth), 
      deposit: (a) => setUser(p => ({...p, balance: p.balance + a})), 
      withdraw: (a) => setUser(p => ({...p, balance: p.balance - a})),
      addToWatchlist: (s) => setUser(p => ({...p, watchlist: [...new Set([...p.watchlist, s])]})),
      removeFromWatchlist: (s) => setUser(p => ({...p, watchlist: p.watchlist.filter(x => x !== s)})),
      squareOffPosition: (s) => {
        const p = user.positions.find(x => x.symbol === s);
        const sec = [...stocks, ...indices.map(i => ({...i, price: i.value}))].find(x => x.symbol === s);
        if (p && sec) placeOrder({ symbol: s, type: 'SELL', orderType: 'MARKET', price: sec.price, quantity: p.quantity, leverage: 1, duration: 'INTRADAY' });
      },
      refreshStockData: async (s) => getStockQuote(s)
    }}>
      {children}
    </AppContext.Provider>
  );
};

// --- Auth Hub ---
const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [showPass, setShowPass] = useState(false);

  const authHandler = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    try {
      if (isLogin) await signInWithEmailAndPassword(auth, email, pass);
      else await createUserWithEmailAndPassword(auth, email, pass);
    } catch { setErr("Auth Failed. Invalid Code."); }
  };

  return (
    <div className="h-full bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[45px] p-8 border border-slate-200 dark:border-slate-800 shadow-2xl animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-[25px] flex items-center justify-center mx-auto mb-5 shadow-2xl shadow-indigo-600/30">
            <TrendingUp size={30} className="text-white"/>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isLogin ? 'Login' : 'Join Nexus'}
          </h2>
          <p className="text-[9px] text-slate-400 mt-1 uppercase font-black tracking-[0.3em]">Authorized Terminal</p>
        </div>
        
        <form className="space-y-4" onSubmit={authHandler}>
          {err && <div className="p-3 bg-rose-50 text-[9px] text-center text-rose-600 font-black uppercase rounded-xl tracking-widest">{err}</div>}
          <div className="space-y-1">
            <label className="text-[8px] font-black text-slate-400 uppercase ml-1 tracking-widest">Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="trader@nexus.com" className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-xs font-black outline-none border-2 border-transparent focus:border-indigo-500 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[8px] font-black text-slate-400 uppercase ml-1 tracking-widest">Access Code</label>
            <div className="relative">
              <input type={showPass ? "text" : "password"} value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••" className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-xs font-black outline-none border-2 border-transparent focus:border-indigo-500 transition-all" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"><Eye size={16} /></button>
            </div>
          </div>
          <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] mt-2 shadow-xl active:scale-95 transition-all">Authenticate</button>
        </form>
        
        <button onClick={()=>setIsLogin(!isLogin)} className="w-full mt-8 text-[9px] font-black uppercase text-slate-400 hover:text-indigo-500 tracking-[0.2em] transition-colors">Switch Mode</button>
      </div>
    </div>
  );
};

// --- Wishlist Mobile ---
const Wishlist = () => {
  const { user, stocks, removeFromWatchlist } = useApp();
  const list = stocks.filter(s => user.watchlist.includes(s.symbol));
  const navigate = useNavigate();
  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="p-4 border-b dark:border-slate-800 bg-white dark:bg-slate-900"><h2 className="font-black text-[10px] uppercase tracking-widest text-center text-slate-500">Wishlist</h2></div>
      <div className="flex-1 overflow-y-auto hide-scrollbar p-3 pb-24 space-y-2">
        {list.map(s => (
          <div key={s.symbol} onClick={() => navigate(`/stock/${s.symbol}`)} className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border dark:border-slate-800 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center font-black text-indigo-600 text-xs">{s.symbol.charAt(0)}</div>
              <div><h4 className="font-black text-xs">{s.symbol}</h4><p className="text-[8px] font-bold text-slate-400 truncate max-w-[140px]">{s.name}</p></div>
            </div>
            <button onClick={(e) => {e.stopPropagation(); removeFromWatchlist(s.symbol);}} className="p-2 text-rose-500 hover:scale-110"><X size={16}/></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Final Main Component ---
const AppContent = () => {
  const { isLoggedIn, loadingAuth } = useApp();
  if (loadingAuth) return <div className="h-full flex items-center justify-center dark:bg-slate-950"><Loader2 className="animate-spin text-indigo-600" size={32}/></div>;
  if (!isLoggedIn) return <Auth />;
  return (
    <div className="h-full flex flex-col">
      <main className="flex-1 overflow-hidden">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/watchlist" element={<Wishlist />} />
          <Route path="/orders" element={<Ledger />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/stock/:symbol" element={<StockDetails />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
};

const App = () => (<AppProvider><Router><AppContent /></Router></AppProvider>);
export default App;