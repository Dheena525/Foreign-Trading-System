import React, { useEffect, useState } from 'react';
import { useFX } from '../context/FXContext';

const PAIRS = [
  { from: 'USD', to: 'EUR' },
  { from: 'USD', to: 'GBP' },
  { from: 'USD', to: 'INR' },
  { from: 'USD', to: 'JPY' },
  { from: 'USD', to: 'AED' },
  { from: 'EUR', to: 'GBP' },
  { from: 'GBP', to: 'JPY' },
  { from: 'EUR', to: 'INR' },
];

export default function TickerBar() {
  const { rates } = useFX();
  const [tickerData, setTickerData] = useState([]);

  useEffect(() => {
    if (!rates['USD']) return;
    const data = PAIRS.map(({ from, to }) => {
      let rate;
      if (from === 'USD') {
        rate = rates['USD'][to];
      } else {
        const fromRate = rates['USD'][from];
        const toRate = rates['USD'][to];
        rate = fromRate && toRate ? toRate / fromRate : null;
      }
      // Simulate a small random daily change for visual effect
      const change = (Math.random() - 0.48) * 0.5;
      return {
        pair: `${from}/${to}`,
        rate: rate ? rate.toFixed(4) : '—',
        change: change.toFixed(2),
        up: change >= 0,
      };
    });
    setTickerData(data);
  }, [rates]);

  if (tickerData.length === 0) return <div className="ticker-bar" />;

  // Double the items for seamless scroll
  const items = [...tickerData, ...tickerData];

  return (
    <div className="ticker-bar">
      <div className="ticker-track">
        {items.map((item, i) => (
          <div className="ticker-item" key={i}>
            <span className="ticker-pair">{item.pair}</span>
            <span className="ticker-rate">{item.rate}</span>
            <span className={`ticker-change ${item.up ? 'up' : 'down'}`}>
              {item.up ? '▲' : '▼'} {Math.abs(item.change)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
