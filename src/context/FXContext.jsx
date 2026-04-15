import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const FXContext = createContext(null);

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AED'];
const PLATFORM_FEE = 0.0025; // 0.25%

// Fallback rates if API fails
const FALLBACK_RATES = {
  EUR: 0.9210,
  GBP: 0.7920,
  INR: 83.4500,
  JPY: 154.3200,
  AED: 3.6725,
};

export function FXProvider({ children }) {
  const [rates, setRates] = useState({});
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [trades, setTrades] = useState(() => {
    const saved = localStorage.getItem('easyfx_trades');
    return saved ? JSON.parse(saved) : [];
  });
  const [alerts, setAlerts] = useState(() => {
    const saved = localStorage.getItem('easyfx_alerts');
    return saved ? JSON.parse(saved) : [];
  });
  const [toasts, setToasts] = useState([]);
  const alertsRef = useRef(alerts);

  useEffect(() => {
    alertsRef.current = alerts;
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('easyfx_trades', JSON.stringify(trades));
  }, [trades]);

  useEffect(() => {
    localStorage.setItem('easyfx_alerts', JSON.stringify(alerts));
  }, [alerts]);

  const fetchRates = useCallback(async (base = 'USD') => {
    try {
      setLoading(true);
      const symbols = CURRENCIES.filter(c => c !== base).join(',');
      const res = await fetch(`/api/fx/latest?from=${base}&to=${symbols}`);
      if (!res.ok) throw new Error('Failed to fetch rates');
      const data = await res.json();
      setRates(prev => ({ ...prev, [base]: data.rates }));
      setBaseCurrency(base);
      setLastUpdated(new Date().toISOString());
      setError(null);

      // Check alerts
      const currentAlerts = alertsRef.current;
      currentAlerts.forEach(alert => {
        const rate = data.rates[alert.to];
        if (rate && alert.from === base) {
          if ((alert.direction === 'above' && rate >= alert.targetRate) ||
              (alert.direction === 'below' && rate <= alert.targetRate)) {
            addToast(`🔔 Alert: ${alert.from}/${alert.to} has ${alert.direction === 'above' ? 'risen above' : 'fallen below'} ${alert.targetRate}. Current: ${rate.toFixed(4)}`, 'warning');
          }
        }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all base currencies we need
  const fetchAllRates = useCallback(async () => {
    try {
      setLoading(true);
      const allRates = {};
      // Try proxy first, then direct, then fallback
      let data;
      try {
        const res = await fetch(`/api/fx/latest?from=USD&to=${CURRENCIES.filter(c => c !== 'USD').join(',')}`);
        if (!res.ok) throw new Error('Proxy failed');
        data = await res.json();
      } catch {
        // Try direct fetch
        try {
          const res = await fetch(`https://api.frankfurter.app/latest?from=USD&to=${CURRENCIES.filter(c => c !== 'USD').join(',')}`);
          if (!res.ok) throw new Error('Direct failed');
          data = await res.json();
        } catch {
          // Use fallback data
          data = { rates: FALLBACK_RATES };
        }
      }
      allRates['USD'] = data.rates;
      setRates(allRates);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch (err) {
      // Final fallback
      setRates({ 'USD': FALLBACK_RATES });
      setLastUpdated(new Date().toISOString());
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllRates();
    const interval = setInterval(fetchAllRates, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, [fetchAllRates]);

  const convert = useCallback((amount, from, to) => {
    if (from === to) return { converted: amount, fee: 0, rate: 1, total: amount };
    // Calculate cross-rate via USD
    let rate;
    if (from === 'USD') {
      rate = rates['USD']?.[to];
    } else if (to === 'USD') {
      rate = rates['USD']?.[from] ? (1 / rates['USD'][from]) : null;
    } else {
      const fromToUsd = rates['USD']?.[from] ? (1 / rates['USD'][from]) : null;
      const usdToTo = rates['USD']?.[to];
      rate = (fromToUsd && usdToTo) ? fromToUsd * usdToTo : null;
    }
    if (!rate) return null;

    const converted = amount * rate;
    const fee = converted * PLATFORM_FEE;
    return {
      converted: converted - fee,
      fee,
      rate,
      total: converted
    };
  }, [rates]);

  const placeTrade = useCallback((trade) => {
    const newTrade = {
      id: Date.now().toString(),
      ...trade,
      status: 'executed',
      settlement: 'T+1',
      timestamp: new Date().toISOString()
    };
    setTrades(prev => [newTrade, ...prev]);
    addToast(`✅ Trade executed: ${trade.amount} ${trade.from} → ${trade.to}`, 'success');
    return newTrade;
  }, []);

  const addAlert = useCallback((alert) => {
    const newAlert = {
      id: Date.now().toString(),
      ...alert,
      createdAt: new Date().toISOString()
    };
    setAlerts(prev => [...prev, newAlert]);
    addToast(`🔔 Alert set for ${alert.from}/${alert.to} ${alert.direction} ${alert.targetRate}`, 'success');
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  return (
    <FXContext.Provider value={{
      rates, baseCurrency, loading, error, lastUpdated,
      currencies: CURRENCIES, platformFee: PLATFORM_FEE,
      trades, alerts, toasts,
      fetchRates, convert, placeTrade, addAlert, removeAlert, addToast
    }}>
      {children}
    </FXContext.Provider>
  );
}

export const useFX = () => useContext(FXContext);
