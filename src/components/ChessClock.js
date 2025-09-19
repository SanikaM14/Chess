import React from 'react';

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts = [];
  if (hours > 0) parts.push(String(hours).padStart(1, '0'));
  parts.push(String(minutes).padStart(2, '0'));
  parts.push(String(seconds).padStart(2, '0'));
  return parts.join(':');
}

export default function ChessClock({ label, timeMs, active, color = 'light' }) {
  const isLow = timeMs <= 10_000; // under 10 seconds
  return (
    <div className={`d-flex align-items-center justify-content-between p-3 rounded border ${active ? 'border-primary' : 'border-secondary-subtle'} ${isLow ? 'bg-danger-subtle' : ''}`}>
      <div className="d-flex align-items-center gap-2">
        <span className={`badge ${color === 'light' ? 'text-bg-light text-dark' : 'text-bg-dark'}`}>{label}</span>
        {active && <span className="badge text-bg-primary">Your move</span>}
      </div>
      <div className="fs-4 fw-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatTime(timeMs)}
      </div>
    </div>
  );
}
