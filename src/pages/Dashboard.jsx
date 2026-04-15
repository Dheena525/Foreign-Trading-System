import React, { useState, useMemo } from 'react';
import { useFX } from '../context/FXContext';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { rates, currencies, convert, loading, lastUpdated, trades } = useFX();
  const { kycStatus } = useAuth();
  const [amount, setAmount] = useState('1000');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');

  const result = useMemo(() => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return null;
    return convert(num, fromCurrency, toCurrency);
  }, [amount, fromCurrency, toCurrency, convert]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const totalTradeVolume = useMemo(() => {
    return trades.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
  }, [trades]);

  const ratePairs = useMemo(() => {
    if (!rates['USD']) return [];
    return Object.entries(rates['USD']).map(([currency, rate]) => ({
      pair: `USD/${currency}`,
      rate: rate.toFixed(4),
      currency,
    }));
  }, [rates]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Real-time currency exchange rates
            {lastUpdated && (
              <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                • Updated {new Date(lastUpdated).toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        {kycStatus !== 'approved' && (
          <span className="badge badge-warning">
            <span className="badge-dot" /> KYC {kycStatus === 'pending' ? 'Pending' : 'Required'}
          </span>
        )}
        {kycStatus === 'approved' && (
          <span className="badge badge-success">
            <span className="badge-dot" /> KYC Verified
          </span>
        )}
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">💱</div>
            <div className="stat-value">{ratePairs.length}</div>
            <div className="stat-label">Active Pairs</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon cyan">📊</div>
            <div className="stat-value">{trades.length}</div>
            <div className="stat-label">Total Trades</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">💰</div>
            <div className="stat-value">${totalTradeVolume.toLocaleString()}</div>
            <div className="stat-label">Trade Volume</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon amber">🏷️</div>
            <div className="stat-value">0.25%</div>
            <div className="stat-label">Platform Fee</div>
          </div>
        </div>

        {/* Currency Converter */}
        <div className="converter-card">
          <div className="card-header">
            <h2 className="card-title">Currency Converter</h2>
            <span className="card-subtitle">Real-time rates from frankfurter.app</span>
          </div>

          <div className="converter-row">
            <div className="converter-field">
              <label className="form-label" htmlFor="convert-amount">Amount</label>
              <input
                type="number"
                id="convert-amount"
                className="form-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                step="0.01"
                placeholder="Enter amount"
              />
            </div>
            <div className="converter-field">
              <label className="form-label" htmlFor="convert-from">From</label>
              <select
                id="convert-from"
                className="form-select"
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
              >
                {currencies.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <button
              className="converter-swap"
              onClick={swapCurrencies}
              title="Swap currencies"
              id="swap-currencies"
            >
              ⇄
            </button>
            <div className="converter-field">
              <label className="form-label" htmlFor="convert-to">To</label>
              <select
                id="convert-to"
                className="form-select"
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
              >
                {currencies.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {result && (
            <div className="converter-result">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    You receive (after fees)
                  </div>
                  <div className="converter-result-amount">
                    {result.converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurrency}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    1 {fromCurrency} = {result.rate.toFixed(4)} {toCurrency}
                  </div>
                </div>
              </div>
              <div className="converter-fee">
                Platform fee (0.25%): <span>{result.fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurrency}</span>
                {' '}• Gross amount: {result.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurrency}
              </div>
            </div>
          )}
        </div>

        {/* Live Rates Table */}
        <div style={{ marginTop: '24px' }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Live Rates (Base: USD)</h2>
              {loading && <span className="spinner" />}
            </div>
            {ratePairs.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Currency Pair</th>
                      <th>Rate</th>
                      <th>Inverse</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ratePairs.map((pair) => (
                      <tr key={pair.currency}>
                        <td style={{ fontWeight: 600 }}>{pair.pair}</td>
                        <td>{pair.rate}</td>
                        <td>{(1 / parseFloat(pair.rate)).toFixed(4)}</td>
                        <td><span className="badge badge-success"><span className="badge-dot" />Live</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="loading-overlay"><span className="spinner" /></div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
