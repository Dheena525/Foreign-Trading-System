import React from 'react';
import { useFX } from '../context/FXContext';

export default function HistoryPage() {
  const { trades } = useFX();

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Trade History</h1>
          <p className="page-subtitle">Complete record of all your executed trades</p>
        </div>
        <span className="badge badge-info">{trades.length} trades</span>
      </div>

      <div className="page-content">
        {trades.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <div className="empty-state-text">No trades yet</div>
              <div className="empty-state-sub">Place your first trade to see it here</div>
            </div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Direction</th>
                  <th>Amount</th>
                  <th>Rate</th>
                  <th>Fee</th>
                  <th>Received</th>
                  <th>Settlement</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {trades.map(trade => {
                  const date = new Date(trade.timestamp);
                  return (
                    <tr key={trade.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{date.toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{date.toLocaleTimeString()}</div>
                      </td>
                      <td>
                        <span style={{
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          {trade.from} <span style={{ color: 'var(--accent-primary)' }}>→</span> {trade.to}
                        </span>
                      </td>
                      <td>{parseFloat(trade.amount).toLocaleString()} {trade.from}</td>
                      <td style={{ fontFamily: 'monospace' }}>{trade.rate.toFixed(4)}</td>
                      <td style={{ color: 'var(--warning)' }}>
                        {trade.fee.toFixed(2)} {trade.to}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {trade.converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {trade.to}
                      </td>
                      <td>
                        <span className="badge badge-info">{trade.settlement}</span>
                      </td>
                      <td>
                        <span className="badge badge-success">
                          <span className="badge-dot" />
                          {trade.status.charAt(0).toUpperCase() + trade.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
