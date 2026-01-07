
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchBTCPrice, getInitialHistory } from './services/cryptoService';
import { analyzePriceMovement } from './services/geminiService';
import { PriceData, ThresholdAlert, MarketAnalysis } from './types';
import PriceChart from './components/PriceChart';
import AlertCard from './components/AlertCard';

const PERCENTAGES = [2, 3, 5, 10];
const POLLING_INTERVAL = 10000; // 10 seconds

const App: React.FC = () => {
  const [price, setPrice] = useState<number>(0);
  const [basePrice, setBasePrice] = useState<number>(0);
  const [history, setHistory] = useState<PriceData[]>([]);
  const [alerts, setAlerts] = useState<ThresholdAlert[]>([]);
  const [analysis, setAnalysis] = useState<MarketAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initRef = useRef(false);

  // Initialize alerts based on a base price
  const createAlerts = useCallback((startPrice: number): ThresholdAlert[] => {
    const newAlerts: ThresholdAlert[] = [];
    PERCENTAGES.forEach(pct => {
      // Upward alert
      newAlerts.push({
        percentage: pct,
        direction: 'up',
        targetPrice: startPrice * (1 + pct / 100),
        isTriggered: false
      });
      // Downward alert
      newAlerts.push({
        percentage: pct,
        direction: 'down',
        targetPrice: startPrice * (1 - pct / 100),
        isTriggered: false
      });
    });
    return newAlerts;
  }, []);

  const handleAnalysis = useCallback(async (curr: number, base: number, hist: PriceData[]) => {
    setIsAnalyzing(true);
    const result = await analyzePriceMovement(curr, base, hist.map(h => h.price));
    setAnalysis(result);
    setIsAnalyzing(false);
  }, []);

  const updateData = useCallback(async () => {
    try {
      const currentPrice = await fetchBTCPrice();
      setPrice(prev => {
        // If it's the first run, set base price and history
        if (!initRef.current) {
          setBasePrice(currentPrice);
          setAlerts(createAlerts(currentPrice));
          setHistory(getInitialHistory(currentPrice));
          initRef.current = true;
          handleAnalysis(currentPrice, currentPrice, []);
        }

        // Check alerts
        setAlerts(prevAlerts => 
          prevAlerts.map(alert => {
            if (alert.isTriggered) return alert;
            const triggered = alert.direction === 'up' 
              ? currentPrice >= alert.targetPrice 
              : currentPrice <= alert.targetPrice;
            return triggered ? { ...alert, isTriggered: true } : alert;
          })
        );

        return currentPrice;
      });

      setHistory(prev => {
        const newEntry = { price: currentPrice, timestamp: Date.now() };
        const updated = [...prev, newEntry].slice(-30); // Keep last 30 readings
        return updated;
      });
    } catch (err) {
      setError("Market communication failed. Retrying...");
    }
  }, [createAlerts, handleAnalysis]);

  useEffect(() => {
    updateData();
    const timer = setInterval(updateData, POLLING_INTERVAL);
    return () => clearInterval(timer);
  }, [updateData]);

  // Request analysis when a major move happens (e.g., alert triggered)
  useEffect(() => {
    if (alerts.some(a => a.isTriggered) && !isAnalyzing) {
       // Deep analysis could be triggered here manually or on threshold crossings
    }
  }, [alerts, isAnalyzing]);

  const resetBase = () => {
    setBasePrice(price);
    setAlerts(createAlerts(price));
    setAnalysis(null);
    handleAnalysis(price, price, history);
  };

  if (!price) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-mono tracking-widest uppercase">Initializing AntiGravity Core...</p>
      </div>
    );
  }

  const priceDiff = price - basePrice;
  const pricePct = (priceDiff / basePrice) * 100;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-1000">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-blue-400 via-emerald-400 to-purple-500 bg-clip-text text-transparent italic">
            ANTIGRAVITY BTC
          </h1>
          <p className="text-slate-500 font-mono text-sm">QUANTITATIVE VOLATILITY ENGINE v1.0.4</p>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-5xl font-mono font-bold tracking-tighter text-white">
            ${price.toLocaleString()}
          </div>
          <div className={`text-sm font-bold flex items-center gap-2 ${priceDiff >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            <span>{priceDiff >= 0 ? '▲' : '▼'} {Math.abs(priceDiff).toLocaleString()}</span>
            <span className="bg-slate-800/50 px-2 py-0.5 rounded">({pricePct.toFixed(2)}%)</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Dashboard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/30 rounded-2xl p-1 border border-slate-800">
            <PriceChart data={history} />
          </div>

          {/* AI Intelligence Panel */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-24 h-24 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5-10-5-10 5z"/></svg>
            </div>
            
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
              <h2 className="text-lg font-bold text-slate-300 uppercase tracking-widest">Neural Strategist Analysis</h2>
            </div>

            {analysis ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-sm">Sentiment:</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                    analysis.sentiment === 'Bullish' ? 'bg-emerald-500/20 text-emerald-400' : 
                    analysis.sentiment === 'Bearish' ? 'bg-red-500/20 text-red-400' : 
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {analysis.sentiment}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed italic border-l-2 border-blue-500/30 pl-4">
                  "{analysis.summary}"
                </p>
                <div className="bg-blue-500/5 p-3 rounded-lg border border-blue-500/20">
                  <span className="text-blue-400 font-bold text-sm block mb-1">RECOMMENDATION:</span>
                  <p className="text-slate-400 text-sm">{analysis.recommendation}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-10 text-slate-500 animate-pulse">
                Neural networks computing market probabilities...
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Alerts */}
        <div className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-bold text-slate-400 text-sm uppercase tracking-widest">Active Thresholds</h3>
            <button 
              onClick={resetBase}
              className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase"
            >
              Reset Baseline
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="space-y-4">
              <div className="text-[10px] text-slate-600 font-bold uppercase pl-2">Accumulation Zones</div>
              {alerts.filter(a => a.direction === 'up').map((alert, idx) => (
                <AlertCard key={`up-${idx}`} alert={alert} currentPrice={price} />
              ))}
            </div>

            <div className="space-y-4">
               <div className="text-[10px] text-slate-600 font-bold uppercase pl-2 mt-4 lg:mt-0">Panic Floors</div>
              {alerts.filter(a => a.direction === 'down').map((alert, idx) => (
                <AlertCard key={`down-${idx}`} alert={alert} currentPrice={price} />
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800/50">
            <div className="text-[10px] text-slate-500 uppercase mb-2 font-bold">Engine Status</div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Baseline Set</span>
              <span className="text-white font-mono">${basePrice.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-xs mt-1">
              <span className="text-slate-400">Sync Interval</span>
              <span className="text-blue-400 font-mono">10,000ms</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-red-500 text-white rounded-full font-bold shadow-2xl animate-bounce">
          {error}
        </div>
      )}

      <footer className="pt-10 pb-4 text-center border-t border-slate-900">
        <p className="text-slate-600 text-[10px] uppercase tracking-widest font-mono">
          Proprietary Intelligence Core &copy; {new Date().getFullYear()} AntiGravity Systems Inc.
        </p>
      </footer>
    </div>
  );
};

export default App;
