import { useState, useEffect } from 'react';

export default function Timer({ timeLimit, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  useEffect(() => { setTimeLeft(timeLimit); }, [timeLimit]);

  useEffect(() => {
    if (timeLeft <= 0) { if (onTimeUp) onTimeUp(); return; }
    const t = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, onTimeUp]);

  const percentage = (timeLeft / timeLimit) * 100;
  const isLow      = timeLeft <= 3;
  const isMedium   = timeLeft <= 7 && !isLow;

  // Bar: healthy = cyan→magenta gradient, medium = orange, low = red
  const barStyle = isLow
    ? { background: '#ef4444', boxShadow: 'inset 0 0 0 transparent' }
    : isMedium
    ? { background: '#f97316' }
    : { background: 'linear-gradient(90deg, #45c4ff, #df6aff)' };

  const textColor = isLow ? '#ef4444' : isMedium ? '#f97316' : '#45c4ff';

  return (
    <>
      {/* Red screen-edge flash when time is low */}
      {isLow && (
        <div
          className="fixed inset-0 pointer-events-none z-40 animate-pulse-fast"
          style={{ boxShadow: 'inset 0 0 80px rgba(239,68,68,0.25)' }}
        />
      )}

      <div className="w-full mb-6 animate-fade-in">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Time Remaining</span>
          <span
            className={`text-3xl font-black tabular-nums ${isLow ? 'animate-pulse-fast' : ''}`}
            style={{ color: textColor }}
          >
            {timeLeft}s
          </span>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="h-3 rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${percentage}%`, ...barStyle }}
          />
        </div>
      </div>
    </>
  );
}
