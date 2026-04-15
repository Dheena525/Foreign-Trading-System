import React, { useState, useMemo } from 'react';
import { useFX } from '../context/FXContext';

export default function TradePage() {
  const { currencies, convert, placeTrade } = useFX();
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState('');
  const [showModal, setShowModal] = useState(false);

  const result = useMemo(() => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return null;
    return convert(num, fromCurrency, toCurrency);
  }, [amount, fromCurrency, toCurrency, convert]);

  const handlePlaceTrade = (e) => {
    e.preventDefault();
    if (!result) return;
    setShowModal(true);
  };

  const confirmTrade = () => {
    placeTrade({
      from: fromCurrency,
      to: toCurrency,
      amount: parseFloat(amount),
      rate: result.rate,
      converted: result.converted,
      fee: result.fee,
    });
    setShowModal(false);
    setAmount('');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Place Trade</h1>
          <p className="page-subtitle">Execute currency trades with transparent pricing</p>
        </div>
      </div>

      <div className="page-content">
        <div className="card" style={{ maxWidth: '640px' }}>
          <div className="card-header">
            <h2 className="card-title">New Trade Order</h2>
          </div>

          <form onSubmit={handlePlaceTrade}>
            <div className="trade-form">
              <div className="form-group">
                <label className="form-label" htmlFor="trade-from">From Currency</label>
                <select
                  id="trade-from"
                  className="form-select"
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                >
                  {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="trade-to">To Currency</label>
                <select
                  id="trade-to"
                  className="form-select"
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                >
                  {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="trade-amount">Amount ({fromCurrency})</label>
                <input
                  type="number"
                  id="trade-amount"
                  className="form-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="0.01"
                  placeholder={`Enter amount in ${fromCurrency}`}
                  required
                />
              </div>

              {result && (
                <div className="form-group full">
                  <div className="converter-result">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Exchange Rate</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: '4px' }}>
                          1 {fromCurrency} = {result.rate.toFixed(4)} {toCurrency}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>You'll receive</div>
                        <div className="converter-result-amount" style={{ fontSize: '1.4rem' }}>
                          {result.converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurrency}
                        </div>
                      </div>
                    </div>
                    <div className="converter-fee" style={{ marginTop: '12px' }}>
                      Platform fee (0.25%): <span>{result.fee.toFixed(2)} {toCurrency}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group full">
                <button
                  type="submit"
                  className="btn btn-primary btn-full btn-lg"
                  disabled={!result || fromCurrency === toCurrency}
                  id="place-trade-btn"
                >
                  {fromCurrency === toCurrency ? 'Select different currencies' : 'Review & Place Trade'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Trade Confirmation Modal */}
      {showModal && result && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">
              <span>📋</span> Trade Confirmation
            </div>

            <div className="modal-row">
              <span className="modal-row-label">Trade Direction</span>
              <span className="modal-row-value">{fromCurrency} → {toCurrency}</span>
            </div>
            <div className="modal-row">
              <span className="modal-row-label">Amount</span>
              <span className="modal-row-value">{parseFloat(amount).toLocaleString()} {fromCurrency}</span>
            </div>
            <div className="modal-row">
              <span className="modal-row-label">Exchange Rate</span>
              <span className="modal-row-value highlight">{result.rate.toFixed(4)}</span>
            </div>
            <div className="modal-row">
              <span className="modal-row-label">Gross Amount</span>
              <span className="modal-row-value">{result.total.toFixed(2)} {toCurrency}</span>
            </div>
            <div className="modal-row">
              <span className="modal-row-label">Platform Fee (0.25%)</span>
              <span className="modal-row-value" style={{ color: 'var(--warning)' }}>
                −{result.fee.toFixed(2)} {toCurrency}
              </span>
            </div>
            <div className="modal-row">
              <span className="modal-row-label">Settlement</span>
              <span className="modal-row-value">T+1 Day</span>
            </div>

            <div className="modal-total">
              <span>You Receive</span>
              <span>{result.converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurrency}</span>
            </div>

            <div style={{
              padding: '12px',
              background: 'var(--info-bg)',
              borderRadius: 'var(--radius-sm)',
              marginTop: '16px',
              fontSize: '0.8rem',
              color: 'var(--info)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}>
              <span>ℹ️</span>
              <span>No hidden fees — all charges are transparently shown above.</span>
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
                id="cancel-trade"
              >
                Cancel
              </button>
              <button
                className="btn btn-success"
                onClick={confirmTrade}
                id="confirm-trade"
              >
                ✓ Confirm Trade
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
