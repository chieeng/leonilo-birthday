import { useEffect, useState } from 'react';
import Counter from './react-bits/Counter.jsx';
import { PARTY_START, PARTY_DAY_END } from '../config.js';

const start = Date.parse(PARTY_START);
const end = Date.parse(PARTY_DAY_END);

export default function Countdown() {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (now >= end) return <p className="countdown-done">Thank you for celebrating with us.</p>;
  if (now >= start) return <p className="countdown-done">The celebration has started!</p>;

  const seconds = Math.floor((start - now) / 1000);
  const units = [
    ['days', Math.floor(seconds / 86400)],
    ['hours', Math.floor(seconds / 3600) % 24],
    ['minutes', Math.floor(seconds / 60) % 60],
    ['seconds', seconds % 60]
  ];

  return (
    <div className="countdown" role="timer" aria-live="off" aria-label="Time until the celebration starts">
      {units.map(([label, value]) => (
        <div key={label} className="countdown-unit">
          <Counter value={value} minDigits={2} direction="down" fontSize="1em" fade={0.12} bounce={0.1} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
