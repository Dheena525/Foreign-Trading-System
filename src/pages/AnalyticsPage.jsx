import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { useFX } from '../context/FXContext';
import { useTheme } from '../context/ThemeContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function AnalyticsPage() {
  const { currencies, alerts, addAlert, removeAlert } = useFX();
  const { theme } = useTheme();
  const [chartData, setChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(true);
  const [chartFrom, setChartFrom] = useState('USD');
  const [chartTo, setChartTo] = useState('EUR');

  // Alert form
  const [alertFrom, setAlertFrom] = useState('USD');
  const [alertTo, setAlertTo] = useState('EUR');
  const [alertDirection, setAlertDirection] = useState('above');
  const [alertTarget, setAlertTarget] = useState('');

  useEffect(() => {
    fetchHistoricalData();
  }, [chartFrom, chartTo]);

  const fetchHistoricalData = async () => {
    if (chartFrom === chartTo) return;
    setChartLoading(true);
    try {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 3);
      const startStr = start.toISOString().split('T')[0];
      const endStr = end.toISOString().split('T')[0];

      let data;
      try {
        const res = await fetch(
          `/api/fx/${startStr}..${endStr}?from=${chartFrom}&to=${chartTo}`
        );
        if (!res.ok) throw new Error('Proxy failed');
        data = await res.json();
      } catch {
        try {
          const res = await fetch(
            `https://api.frankfurter.app/${startStr}..${endStr}?from=${chartFrom}&to=${chartTo}`
          );
          if (!res.ok) throw new Error('Direct failed');
          data = await res.json();
        } catch {
          // Generate mock historical data
          const mockRates = {};
          const baseRate = chartFrom === 'USD' && chartTo === 'EUR' ? 0.92 :
                           chartFrom === 'USD' && chartTo === 'GBP' ? 0.79 :
                           chartFrom === 'USD' && chartTo === 'INR' ? 83.45 :
                           chartFrom === 'USD' && chartTo === 'JPY' ? 154.32 :
                           chartFrom === 'USD' && chartTo === 'AED' ? 3.67 : 1.0;
          const d = new Date(start);
          while (d <= end) {
            if (d.getDay() !== 0 && d.getDay() !== 6) {
              const key = d.toISOString().split('T')[0];
              const variation = (Math.random() - 0.5) * 0.04 * baseRate;
              mockRates[key] = { [chartTo]: parseFloat((baseRate + variation).toFixed(4)) };
            }
            d.setDate(d.getDate() + 1);
          }
          data = { rates: mockRates };
        }
      }

      const labels = Object.keys(data.rates);
      const values = labels.map(date => data.rates[date][chartTo]);

      const textColor = theme === 'dark' ? '#94a3b8' : '#475569';
      const gridColor = theme === 'dark' ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)';

      setChartData({
        labels: labels.map(d => {
          const date = new Date(d);
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }),
        datasets: [{
          label: `${chartFrom}/${chartTo}`,
          data: values,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.08)',
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointBackgroundColor: '#6366f1',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
          tension: 0.35,
          fill: true,
        }],
        _textColor: textColor,
        _gridColor: gridColor,
      });
    } catch (err) {
      console.error('Failed to fetch historical data', err);
    } finally {
      setChartLoading(false);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        labels: {
          color: chartData?._textColor || '#94a3b8',
          font: { family: 'Inter', weight: 500 },
        }
      },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#1a2035' : '#ffffff',
        titleColor: theme === 'dark' ? '#f1f5f9' : '#0f172a',
        bodyColor: theme === 'dark' ? '#94a3b8' : '#475569',
        borderColor: theme === 'dark' ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.1)',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        titleFont: { family: 'Inter', weight: 600 },
        bodyFont: { family: 'Inter' },
        callbacks: {
          label: (ctx) => `Rate: ${ctx.parsed.y.toFixed(4)}`
        }
      }
    },
    scales: {
      x: {
        grid: { color: chartData?._gridColor || 'rgba(148,163,184,0.1)' },
        ticks: {
          color: chartData?._textColor || '#94a3b8',
          font: { family: 'Inter', size: 11 },
          maxTicksLimit: 12,
        }
      },
      y: {
        grid: { color: chartData?._gridColor || 'rgba(148,163,184,0.1)' },
        ticks: {
          color: chartData?._textColor || '#94a3b8',
          font: { family: 'Inter', size: 11 },
        }
      }
    }
  };

  const handleAddAlert = (e) => {
    e.preventDefault();
    if (!alertTarget || alertFrom === alertTo) return;
    addAlert({
      from: alertFrom,
      to: alertTo,
      direction: alertDirection,
      targetRate: parseFloat(alertTarget),
    });
    setAlertTarget('');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Alerts</h1>
          <p className="page-subtitle">Historical exchange rates and custom rate alerts</p>
        </div>
      </div>

      <div className="page-content">
        {/* Chart Section */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <h2 className="card-title">Exchange Rate History (3 Months)</h2>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <select
                className="form-select"
                value={chartFrom}
                onChange={(e) => setChartFrom(e.target.value)}
                style={{ width: 'auto', padding: '8px 32px 8px 12px', fontSize: '0.85rem' }}
                id="chart-from"
              >
                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <span style={{ color: 'var(--text-muted)' }}>→</span>
              <select
                className="form-select"
                value={chartTo}
                onChange={(e) => setChartTo(e.target.value)}
                style={{ width: 'auto', padding: '8px 32px 8px 12px', fontSize: '0.85rem' }}
                id="chart-to"
              >
                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="chart-container">
            {chartLoading ? (
              <div className="loading-overlay"><span className="spinner" /></div>
            ) : chartData ? (
              <Line data={chartData} options={chartOptions} />
            ) : (
              <div className="empty-state">
                <div className="empty-state-text">Select different currencies to view history</div>
              </div>
            )}
          </div>
        </div>

        {/* Rate Alerts */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Set Rate Alert</h2>
            </div>
            <form onSubmit={handleAddAlert}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="alert-from">From</label>
                  <select
                    id="alert-from"
                    className="form-select"
                    value={alertFrom}
                    onChange={(e) => setAlertFrom(e.target.value)}
                  >
                    {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="alert-to">To</label>
                  <select
                    id="alert-to"
                    className="form-select"
                    value={alertTo}
                    onChange={(e) => setAlertTo(e.target.value)}
                  >
                    {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="alert-direction">When Rate Goes</label>
                <select
                  id="alert-direction"
                  className="form-select"
                  value={alertDirection}
                  onChange={(e) => setAlertDirection(e.target.value)}
                >
                  <option value="above">Above ▲</option>
                  <option value="below">Below ▼</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="alert-target">Target Rate</label>
                <input
                  type="number"
                  id="alert-target"
                  className="form-input"
                  value={alertTarget}
                  onChange={(e) => setAlertTarget(e.target.value)}
                  step="0.0001"
                  placeholder="e.g. 0.9200"
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={!alertTarget || alertFrom === alertTo}
                id="add-alert-btn"
              >
                🔔 Set Alert
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Active Alerts</h2>
              <span className="badge badge-info">{alerts.length} active</span>
            </div>
            {alerts.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 20px' }}>
                <div className="empty-state-icon">🔔</div>
                <div className="empty-state-text">No alerts set</div>
                <div className="empty-state-sub">Create an alert to get notified</div>
              </div>
            ) : (
              <div>
                {alerts.map(alert => (
                  <div className="alert-item" key={alert.id}>
                    <div className="alert-info">
                      <div className="alert-icon">🔔</div>
                      <div>
                        <div className="alert-pair">{alert.from}/{alert.to}</div>
                        <div className="alert-target">
                          {alert.direction === 'above' ? '▲ Above' : '▼ Below'} {alert.targetRate}
                        </div>
                      </div>
                    </div>
                    <button
                      className="alert-delete"
                      onClick={() => removeAlert(alert.id)}
                      title="Delete alert"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
